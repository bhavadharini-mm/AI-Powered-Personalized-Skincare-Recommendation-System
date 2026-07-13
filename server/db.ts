import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { User, SkinAnalysis, Product, WaterLog, Reminder, Article } from '../src/types';

const DB_FILE = path.join(process.cwd(), 'db.json');

export interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  analyses: SkinAnalysis[];
  products: Product[];
  waterLogs: WaterLog[];
  reminders: Reminder[];
  articles: Article[];
}

// Ensure database file exists with sample data
export function initializeDb() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      JSON.parse(content);
      return;
    } catch (e) {
      console.error("Corrupted database file. Re-initializing.", e);
    }
  }

  // Generate robust sample data
  const adminPasswordHash = bcrypt.hashSync('admin123', 10);
  const userPasswordHash = bcrypt.hashSync('user123', 10);

  const initialData: DatabaseSchema = {
    users: [
      {
        id: 'admin-id',
        email: 'admin@dermacare.com',
        name: 'Bhavadharini Admin',
        role: 'admin',
        isVerified: true,
        createdAt: new Date().toISOString(),
        waterTargetMl: 2500,
        passwordHash: adminPasswordHash,
      },
      {
        id: 'user-id',
        email: 'user@example.com',
        name: 'Priya Sharma',
        role: 'user',
        isVerified: true,
        skinType: 'Combination',
        createdAt: new Date().toISOString(),
        waterTargetMl: 2000,
        passwordHash: userPasswordHash,
      }
    ],
    analyses: [
      {
        id: 'analysis-1',
        userId: 'user-id',
        imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&q=80',
        date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days ago
        healthScore: 72,
        detectedConcerns: [
          { name: 'Oily Skin', confidence: 88, severity: 'moderate', description: 'Excessive sebum production detected in the T-zone area.' },
          { name: 'Dark Spots', confidence: 75, severity: 'mild', description: 'Minor pigmentation marks on the cheek region.' },
          { name: 'Large Pores', confidence: 82, severity: 'moderate', description: 'Visible enlarged pores near the nose and inner cheeks.' }
        ],
        recommendations: {
          morning: [
            'Cleanser: Salicylic Acid 2% foaming wash to regulate oil.',
            'Serum: Niacinamide 10% serum to refine pores and balance sebum.',
            'Moisturizer: Ultra-lightweight Hyaluronic Acid gel.',
            'Sunscreen: SPF 50 Broad Spectrum Matte Finish Sunscreen.'
          ],
          night: [
            'Cleanser: Gentle hydrating cleanser.',
            'Treatment: Azelaic Acid 10% cream to target dark spots.',
            'Moisturizer: Ceramide-rich night repair gel.'
          ],
          ingredients: ['Salicylic Acid', 'Niacinamide', 'Hyaluronic Acid', 'Azelaic Acid']
        },
        notes: 'Initial scan. Skin shows active sebum secretion and slight pigmentation.'
      },
      {
        id: 'analysis-2',
        userId: 'user-id',
        imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&q=80',
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
        healthScore: 76,
        detectedConcerns: [
          { name: 'Oily Skin', confidence: 78, severity: 'mild', description: 'Sebum is reducing, but slight shininess remains.' },
          { name: 'Dark Spots', confidence: 68, severity: 'mild', description: 'Pigmentation is slightly fading.' },
          { name: 'Large Pores', confidence: 75, severity: 'mild', description: 'Pores look marginally tighter.' }
        ],
        recommendations: {
          morning: [
            'Cleanser: Salicylic Acid 2% foaming wash to regulate oil.',
            'Serum: Niacinamide 10% serum to refine pores and balance sebum.',
            'Moisturizer: Ultra-lightweight Hyaluronic Acid gel.',
            'Sunscreen: SPF 50 Broad Spectrum Matte Finish Sunscreen.'
          ],
          night: [
            'Cleanser: Gentle hydrating cleanser.',
            'Treatment: Retinol 0.2% in Squalane (alternate nights) to stimulate cell turn-over.',
            'Moisturizer: Ceramide-rich night repair gel.'
          ],
          ingredients: ['Salicylic Acid', 'Niacinamide', 'Hyaluronic Acid', 'Retinol', 'Ceramides']
        },
        notes: '1-week follow up. Excellent improvement in pore structure and oil control.'
      }
    ],
    products: [
      {
        id: 'prod-1',
        name: 'Bhavadharini Salicylic clarifying wash',
        brand: 'AI DermaCare',
        category: 'Cleanser',
        price: 18.99,
        rating: 4.8,
        suitableSkinType: ['Oily', 'Combination', 'Acne-prone'],
        benefits: ['Deep pore cleansing', 'Regulates sebum production', 'Fights acne bacteria'],
        imageUrl: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=500&q=80',
        ingredients: ['Salicylic Acid 2%', 'Tea Tree Oil', 'Green Tea Extract']
      },
      {
        id: 'prod-2',
        name: 'Luminous Niacinamide Pore Refiner',
        brand: 'AI DermaCare',
        category: 'Serum',
        price: 24.50,
        rating: 4.9,
        suitableSkinType: ['All Skin Types', 'Combination', 'Oily'],
        benefits: ['Shrinks large pores', 'Fades hyperpigmentation', 'Strengthens skin barrier'],
        imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80',
        ingredients: ['Niacinamide 10%', 'Zinc PCA 1%', 'Allantoin']
      },
      {
        id: 'prod-3',
        name: 'Hydro-Dew Hyaluronic Gel Moisturizer',
        brand: 'AI DermaCare',
        category: 'Moisturizer',
        price: 21.00,
        rating: 4.7,
        suitableSkinType: ['Dry', 'Normal', 'Dehydrated'],
        benefits: ['Deep 72-hour hydration', 'Plumps fine lines', 'Non-greasy rapid absorption'],
        imageUrl: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=500&q=80',
        ingredients: ['Hyaluronic Acid 2%', 'Pro-Vitamin B5', 'Cucumber Extract']
      },
      {
        id: 'prod-4',
        name: 'Eclipse Matte-Finish Fluid SPF 50+',
        brand: 'AI DermaCare',
        category: 'Sunscreen',
        price: 22.99,
        rating: 4.8,
        suitableSkinType: ['Oily', 'Combination', 'Sensitive'],
        benefits: ['Broad spectrum UVA/UVB protection', 'No white cast', 'Controls oil for 8 hours'],
        imageUrl: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=500&q=80',
        ingredients: ['Zinc Oxide', 'Titanium Dioxide', 'Centella Asiatica']
      },
      {
        id: 'prod-5',
        name: 'Ceramide Barrier Night Restoration Cream',
        brand: 'AI DermaCare',
        category: 'Moisturizer',
        price: 26.00,
        rating: 4.9,
        suitableSkinType: ['Sensitive', 'Dry', 'Damaged Skin'],
        benefits: ['Restores compromised skin barrier', 'Intense overnight repair', 'Calms redness'],
        imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80',
        ingredients: ['Ceramides NP/AP/EOP', 'Cholesterol', 'Phytosphingosine', 'Oat Beta-Glucan']
      },
      {
        id: 'prod-6',
        name: 'Advanced Retinol 0.5% Night Treatment',
        brand: 'AI DermaCare',
        category: 'Treatment',
        price: 28.50,
        rating: 4.6,
        suitableSkinType: ['Mature', 'Normal', 'Combination'],
        benefits: ['Reduces fine lines and wrinkles', 'Boosts collagen', 'Smooths uneven texture'],
        imageUrl: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500&q=80',
        ingredients: ['Retinol 0.5%', 'Squalane', 'Bakuchiol', 'Vitamin E']
      }
    ],
    waterLogs: [
      { id: 'w-1', userId: 'user-id', date: new Date().toISOString().split('T')[0], amountMl: 1500 },
      { id: 'w-2', userId: 'user-id', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], amountMl: 2200 },
      { id: 'w-3', userId: 'user-id', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], amountMl: 1800 },
      { id: 'w-4', userId: 'user-id', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], amountMl: 2500 },
      { id: 'w-5', userId: 'user-id', date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], amountMl: 2000 },
      { id: 'w-6', userId: 'user-id', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], amountMl: 1200 },
      { id: 'w-7', userId: 'user-id', date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], amountMl: 2100 }
    ],
    reminders: [
      { id: 'rem-1', userId: 'user-id', type: 'face-wash', time: '08:00', isCompletedToday: true, history: { [new Date().toISOString().split('T')[0]]: true } },
      { id: 'rem-2', userId: 'user-id', type: 'sunscreen', time: '09:00', isCompletedToday: false, history: {} },
      { id: 'rem-3', userId: 'user-id', type: 'moisturizer', time: '21:00', isCompletedToday: false, history: {} },
      { id: 'rem-4', userId: 'user-id', type: 'water', time: '12:00', isCompletedToday: true, history: { [new Date().toISOString().split('T')[0]]: true } }
    ],
    articles: [
      {
        id: 'art-1',
        title: 'Demystifying Retinoids: The Gold Standard of Anti-Aging',
        excerpt: 'Learn how retinol, retinal, and retinoic acid work, how to introduce them to your skin, and avoid the purging phase.',
        content: `Retinoids are derivatives of Vitamin A and stand out as one of the most scientifically validated skincare ingredients in modern dermatology. They speed up skin cell turnover, increase collagen production, unclog pores, and fade dark spots.

        ### Why Retinol Works
        When applied to the skin, retinol is converted by natural enzymes into retinoic acid. It then interacts directly with skin cell receptors to stimulate the production of new skin cells and inhibit collagen breakdown.

        ### How to Start Without Irritation
        1. **Start Low and Slow**: Begin with a low concentration (e.g., 0.2%) and apply only 2 nights a week.
        2. **The Sandwich Method**: Apply a layer of moisturizer, then your retinol, followed by another layer of moisturizer. This cushions the penetration and decreases irritation.
        3. **Always Wear Sunscreen**: Retinol makes your skin highly sensitive to sunlight. Daily SPF 30+ is mandatory.`,
        category: 'Anti-Aging',
        author: 'Dr. Bhavadharini, Chief Dermatologist',
        readTime: '5 min read',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        imageUrl: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=500&q=80'
      },
      {
        id: 'art-2',
        title: 'Building a Strong Moisture Barrier with Ceramides',
        excerpt: 'Is your skin red, tight, or stinging? Your lipid barrier might be compromised. Discover how ceramides restore health.',
        content: `Your skin barrier, specifically the stratum corneum, acts as a protective shield. It keeps moisture in and pathogens out. Think of it as a brick wall: your skin cells are the bricks, and lipids—primarily ceramides, cholesterol, and fatty acids—are the mortar.

        ### Signs of a Damaged Barrier
        - Constant dryness or flakiness.
        - Redness and burning when applying standard products.
        - Uncharacteristic acne breakouts.

        ### How to Heal
        Strip back your routine. Stop all exfoliants (AHA, BHA) and retinol. Wash with a pH-balanced, non-foaming cleanser and apply a barrier balm heavy in Ceramides, Panthenol, and Centella Asiatica. Normal repair takes 2 to 4 weeks.`,
        category: 'Barrier Repair',
        author: 'Dr. Sarah Jenkins, Clinical Researcher',
        readTime: '4 min read',
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        imageUrl: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=500&q=80'
      },
      {
        id: 'art-3',
        title: 'Niacinamide: The Multi-Tasking Hero for All Skin Types',
        excerpt: 'From shrinking pores to regulating sebum and soothing redness, Niacinamide does it all with absolute gentleness.',
        content: `Niacinamide, also known as Vitamin B3, is a water-soluble vitamin that is exceptionally well-tolerated by virtually all skin types, including rosacea-prone skin.

        ### Core Benefits
        - **Refines Pores**: Restores natural skin elasticity, helping stretched pores bounce back to their standard size.
        - **Controls Sebum**: Excellent at moderating excess oil production without drying skin.
        - **Fades Marks**: Restricts the transfer of pigment packets (melanosomes) from melanocytes to skin cells.`,
        category: 'Ingredients',
        author: 'Dr. Bhavadharini, Chief Dermatologist',
        readTime: '3 min read',
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80'
      }
    ]
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
}

export function getDb(): DatabaseSchema {
  initializeDb();
  const content = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(content);
}

export function writeDb(data: DatabaseSchema) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
