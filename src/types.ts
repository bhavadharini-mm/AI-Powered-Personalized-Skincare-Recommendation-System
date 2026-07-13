export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  isVerified: boolean;
  skinType?: string;
  createdAt: string;
  waterTargetMl: number;
}

export interface ConcernDetail {
  name: string;
  confidence: number;
  severity: 'mild' | 'moderate' | 'severe' | 'none';
  description: string;
}

export interface SkinAnalysis {
  id: string;
  userId: string;
  imageUrl: string;
  date: string;
  healthScore: number;
  detectedConcerns: ConcernDetail[];
  recommendations: {
    morning: string[];
    night: string[];
    ingredients: string[];
  };
  notes: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  rating: number;
  suitableSkinType: string[];
  benefits: string[];
  imageUrl: string;
  ingredients: string[];
}

export interface WaterLog {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  amountMl: number;
}

export interface Reminder {
  id: string;
  userId: string;
  type: 'face-wash' | 'moisturizer' | 'sunscreen' | 'water';
  time: string;
  isCompletedToday: boolean;
  history?: { [date: string]: boolean };
}

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  readTime: string;
  date: string;
  imageUrl: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}
