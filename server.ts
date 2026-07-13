import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';

import { getDb, writeDb, initializeDb } from './server/db';
import { analyzeSkin, chatSkincare } from './server/gemini';
import { User, SkinAnalysis, Product, Reminder, WaterLog, Article } from './src/types';

// Initialize local JSON DB
initializeDb();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'Bhavadharini_DermaCare_Super_Secret_Key_2026';

// Request body parser with larger size limit for base64 skin photos
app.use(express.json({ limit: '10mb' }));

// Helper interface for authenticated requests
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'admin' | 'user';
  };
}

// Authentication Middleware
function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, decoded: any) => {
    if (err) {
      res.status(403).json({ error: 'Invalid or expired token' });
      return;
    }
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };
    next();
  });
}

// Admin-Only Middleware
function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges required' });
    return;
  }
  next();
}

// ==========================================
// AUTHENTICATION APIs
// ==========================================

// Register
app.post('/api/auth/register', (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ error: 'All fields (email, password, name) are required' });
      return;
    }

    const db = getDb();
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (existing) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const userId = 'u-' + Math.random().toString(36).substr(2, 9);

    const newUser: User = {
      id: userId,
      email: email.toLowerCase(),
      name,
      role: 'user',
      isVerified: false, // Starts as false for verification flow
      skinType: 'Combination',
      createdAt: new Date().toISOString(),
      waterTargetMl: 2000,
    };

    // Save user with password hash
    db.users.push({ ...newUser, passwordHash });

    // Initialize daily reminders for this user
    const userReminders: Reminder[] = [
      { id: 'rem-' + Math.random().toString(36).substr(2, 9), userId, type: 'face-wash', time: '08:00', isCompletedToday: false, history: {} },
      { id: 'rem-' + Math.random().toString(36).substr(2, 9), userId, type: 'sunscreen', time: '09:00', isCompletedToday: false, history: {} },
      { id: 'rem-' + Math.random().toString(36).substr(2, 9), userId, type: 'moisturizer', time: '21:00', isCompletedToday: false, history: {} },
      { id: 'rem-' + Math.random().toString(36).substr(2, 9), userId, type: 'water', time: '12:00', isCompletedToday: false, history: {} },
    ];
    db.reminders.push(...userReminders);

    writeDb(db);

    const token = jwt.sign({ id: userId, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ token, user: newUser });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Login
app.post('/api/auth/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const db = getDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      res.status(400).json({ error: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    // Exclude passwordHash from user object sent to client
    const { passwordHash, ...userResponse } = user;

    res.json({ token, user: userResponse });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get User Profile
app.get('/api/auth/profile', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const user = db.users.find(u => u.id === req.user?.id);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const { passwordHash, ...userResponse } = user;
    res.json(userResponse);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update Profile
app.post('/api/auth/profile/update', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const { name, skinType, waterTargetMl } = req.body;
    const db = getDb();
    const userIndex = db.users.findIndex(u => u.id === req.user?.id);

    if (userIndex === -1) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (name) db.users[userIndex].name = name;
    if (skinType) db.users[userIndex].skinType = skinType;
    if (waterTargetMl !== undefined) db.users[userIndex].waterTargetMl = Number(waterTargetMl);

    writeDb(db);

    const { passwordHash, ...userResponse } = db.users[userIndex];
    res.json(userResponse);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Forgot Password Flow (simulated)
app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }
    const db = getDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      res.status(404).json({ error: 'No account registered with this email' });
      return;
    }

    res.json({ message: 'A secure password reset link has been dispatched to your email address.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Email Verification (simulated)
app.post('/api/auth/verify-email', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const userIndex = db.users.findIndex(u => u.id === req.user?.id);

    if (userIndex === -1) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    db.users[userIndex].isVerified = true;
    writeDb(db);

    res.json({ message: 'Email address successfully verified!', isVerified: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// SKIN ANALYSIS APIs
// ==========================================

// Run Skin Analysis
app.post('/api/skin/analyze', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { image, mimeType } = req.body;

    if (!image) {
      res.status(400).json({ error: 'Image data (base64) is required' });
      return;
    }

    const typeOfMime = mimeType || 'image/jpeg';

    // Call Gemini AI skin analyzer
    const analysisResult = await analyzeSkin(image, typeOfMime);

    // Save to local DB
    const db = getDb();
    const newAnalysis: SkinAnalysis = {
      id: 'an-' + Math.random().toString(36).substr(2, 9),
      userId: req.user!.id,
      imageUrl: image, // Store base64 directly (eliminates Cloudinary lockouts)
      date: new Date().toISOString(),
      ...analysisResult
    };

    db.analyses.push(newAnalysis);

    // Update user skinType if detected & user doesn't have one
    const userIndex = db.users.findIndex(u => u.id === req.user?.id);
    if (userIndex !== -1 && !db.users[userIndex].skinType) {
      const skinTypeConcern = analysisResult.detectedConcerns.find(c =>
        ['Dry Skin', 'Oily Skin', 'Combination Skin', 'Sensitive Skin'].includes(c.name)
      );
      if (skinTypeConcern) {
        db.users[userIndex].skinType = skinTypeConcern.name.replace(' Skin', '');
      } else {
        db.users[userIndex].skinType = 'Normal';
      }
    }

    writeDb(db);

    res.json(newAnalysis);
  } catch (error: any) {
    console.error("Analysis API failed:", error);
    res.status(500).json({ error: 'Failsafe skin analysis failed to execute. please retry.' });
  }
});

// List User History
app.get('/api/skin/history', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const userHistory = db.analyses
      .filter(an => an.userId === req.user?.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    res.json(userHistory);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Scan History
app.delete('/api/skin/history/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const analysisIndex = db.analyses.findIndex(an => an.id === req.params.id && (an.userId === req.user?.id || req.user?.role === 'admin'));

    if (analysisIndex === -1) {
      res.status(404).json({ error: 'Analysis record not found' });
      return;
    }

    db.analyses.splice(analysisIndex, 1);
    writeDb(db);

    res.json({ success: true, message: 'Scan history item deleted' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// PRODUCTS APIs (CRUD + Admin panel)
// ==========================================

// List
app.get('/api/products', (req: Request, res: Response) => {
  try {
    const db = getDb();
    res.json(db.products);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create
app.post('/api/products', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const productData = req.body;
    const db = getDb();

    const newProduct: Product = {
      id: 'prod-' + Math.random().toString(36).substr(2, 9),
      name: productData.name,
      brand: productData.brand || 'Bhavadharini AI',
      category: productData.category || 'Moisturizer',
      price: Number(productData.price) || 0,
      rating: Number(productData.rating) || 5.0,
      suitableSkinType: Array.isArray(productData.suitableSkinType) ? productData.suitableSkinType : ['All'],
      benefits: Array.isArray(productData.benefits) ? productData.benefits : [],
      imageUrl: productData.imageUrl || 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=500&q=80',
      ingredients: Array.isArray(productData.ingredients) ? productData.ingredients : []
    };

    db.products.push(newProduct);
    writeDb(db);

    res.status(201).json(newProduct);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update
app.put('/api/products/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const prodIndex = db.products.findIndex(p => p.id === req.params.id);

    if (prodIndex === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const updated = { ...db.products[prodIndex], ...req.body };
    db.products[prodIndex] = updated;
    writeDb(db);

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete
app.delete('/api/products/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const prodIndex = db.products.findIndex(p => p.id === req.params.id);

    if (prodIndex === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    db.products.splice(prodIndex, 1);
    writeDb(db);

    res.json({ success: true, message: 'Product deleted' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// REMINDERS APIs
// ==========================================

// List reminders
app.get('/api/reminders', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const userReminders = db.reminders.filter(r => r.userId === req.user?.id);
    res.json(userReminders);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Toggle Reminder state
app.post('/api/reminders/toggle', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const { reminderId } = req.body;
    const db = getDb();
    const remIndex = db.reminders.findIndex(r => r.id === reminderId && r.userId === req.user?.id);

    if (remIndex === -1) {
      res.status(404).json({ error: 'Reminder not found' });
      return;
    }

    const todayDateStr = new Date().toISOString().split('T')[0];
    const currentState = db.reminders[remIndex].isCompletedToday;
    const nextState = !currentState;

    db.reminders[remIndex].isCompletedToday = nextState;

    if (!db.reminders[remIndex].history) {
      db.reminders[remIndex].history = {};
    }

    if (nextState) {
      db.reminders[remIndex].history![todayDateStr] = true;
    } else {
      delete db.reminders[remIndex].history![todayDateStr];
    }

    writeDb(db);

    res.json(db.reminders[remIndex]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// WATER INTAKE TRACKER
// ==========================================

// Log Water
app.post('/api/water/log', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const { amountMl } = req.body;

    if (!amountMl) {
      res.status(400).json({ error: 'Water amount (ml) is required' });
      return;
    }

    const db = getDb();
    const todayDateStr = new Date().toISOString().split('T')[0];

    const existingLogIndex = db.waterLogs.findIndex(w => w.userId === req.user?.id && w.date === todayDateStr);

    if (existingLogIndex !== -1) {
      db.waterLogs[existingLogIndex].amountMl += Number(amountMl);
      writeDb(db);
      res.json(db.waterLogs[existingLogIndex]);
    } else {
      const newLog: WaterLog = {
        id: 'w-' + Math.random().toString(36).substr(2, 9),
        userId: req.user!.id,
        date: todayDateStr,
        amountMl: Number(amountMl)
      };
      db.waterLogs.push(newLog);
      writeDb(db);
      res.json(newLog);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get Water Logs
app.get('/api/water/history', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const logs = db.waterLogs
      .filter(w => w.userId === req.user?.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-30); // Last 30 logs

    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// ARTICLES APIs
// ==========================================

app.get('/api/articles', (req: Request, res: Response) => {
  try {
    const db = getDb();
    res.json(db.articles);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/articles', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const { title, excerpt, content, category, author, readTime, imageUrl } = req.body;

    const newArticle: Article = {
      id: 'art-' + Math.random().toString(36).substr(2, 9),
      title,
      excerpt,
      content,
      category,
      author: author || 'Dr. Bhavadharini',
      readTime: readTime || '4 min read',
      date: new Date().toLocaleDateString(),
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1617897903246-719242758050?w=500&q=80'
    };

    db.articles.push(newArticle);
    writeDb(db);

    res.status(201).json(newArticle);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/articles/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const artIndex = db.articles.findIndex(a => a.id === req.params.id);

    if (artIndex === -1) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }

    db.articles[artIndex] = { ...db.articles[artIndex], ...req.body };
    writeDb(db);

    res.json(db.articles[artIndex]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/articles/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const artIndex = db.articles.findIndex(a => a.id === req.params.id);

    if (artIndex === -1) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }

    db.articles.splice(artIndex, 1);
    writeDb(db);

    res.json({ success: true, message: 'Article deleted' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// CHATBOT API
// ==========================================

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const botResponse = await chatSkincare(message, history || []);
    res.json({ text: botResponse });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// ADMIN DASHBOARD & USER MANAGE APIs
// ==========================================

// Analytics
app.get('/api/admin/analytics', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();

    // Calculations
    const totalUsers = db.users.length;
    const totalScans = db.analyses.length;
    const totalProducts = db.products.length;
    const totalArticles = db.articles.length;

    // Concern Frequency breakdown
    const concernCounts: { [key: string]: number } = {};
    db.analyses.forEach(an => {
      an.detectedConcerns.forEach(c => {
        concernCounts[c.name] = (concernCounts[c.name] || 0) + 1;
      });
    });

    // Average health score
    const avgHealthScore = totalScans > 0
      ? Math.round(db.analyses.reduce((sum, a) => sum + a.healthScore, 0) / totalScans)
      : 0;

    res.json({
      totalUsers,
      totalScans,
      totalProducts,
      totalArticles,
      concernCounts,
      avgHealthScore,
      recentAnalyses: db.analyses.slice(-5).map(an => {
        const user = db.users.find(u => u.id === an.userId);
        return {
          id: an.id,
          userName: user?.name || 'Anonymous',
          userEmail: user?.email || 'N/A',
          date: an.date,
          healthScore: an.healthScore
        };
      })
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// List Users
app.get('/api/admin/users', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const cleanUsers = db.users.map(u => {
      const { passwordHash, ...safeUser } = u;
      return safeUser;
    });
    res.json(cleanUsers);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update user role
app.put('/api/admin/users/:id/role', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const { role } = req.body;
    if (role !== 'admin' && role !== 'user') {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }

    const db = getDb();
    const userIndex = db.users.findIndex(u => u.id === req.params.id);

    if (userIndex === -1) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Guard: Prevent self demotion
    if (req.params.id === req.user?.id && role !== 'admin') {
      res.status(400).json({ error: 'Cannot demote your own admin account' });
      return;
    }

    db.users[userIndex].role = role;
    writeDb(db);

    const { passwordHash, ...userResponse } = db.users[userIndex];
    res.json(userResponse);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user
app.delete('/api/admin/users/:id', authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const userIndex = db.users.findIndex(u => u.id === req.params.id);

    if (userIndex === -1) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Prevent self deletion
    if (req.params.id === req.user?.id) {
      res.status(400).json({ error: 'Cannot delete your own admin account' });
      return;
    }

    // Remove user
    db.users.splice(userIndex, 1);

    // Remove associated analyses and water logs and reminders
    db.analyses = db.analyses.filter(an => an.userId !== req.params.id);
    db.waterLogs = db.waterLogs.filter(w => w.userId !== req.params.id);
    db.reminders = db.reminders.filter(r => r.userId !== req.params.id);

    writeDb(db);

    res.json({ success: true, message: 'User and all associated tracking logs successfully removed' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// VITE OR STATIC ASSETS SERVING MIDDLEWARE
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Mount Vite dev middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bhavadharini AI DermaCare listening on http://localhost:${PORT}`);
  });
}

startServer();
