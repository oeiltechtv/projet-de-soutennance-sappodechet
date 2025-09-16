import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { connectToDatabase } from './config/db.js';
import path from 'path';
import fs from 'fs';
import authRoutes from './routes/auth.routes.js';
import utilisateursRoutes from './routes/users.routes.js';
import signalementsRoutes from './routes/reports.routes.js';
import planningsRoutes from './routes/schedules.routes.js';
import statsRoutes from './routes/stats.routes.js';
import statisticsRoutes from './routes/statistics.routes.js';
import notificationsRoutes from './routes/notifications.js';
import gamificationRoutes from './routes/gamification.js';
import adminRoutes from './routes/admin.routes.js';
import quickActivateRoutes from './routes/quick-activate.js';

dotenv.config();

// Initialize DB
await connectToDatabase();

const app = express();

// Security & Utils
app.use(helmet({
  crossOriginResourcePolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Rate Limiter (basic)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
});
app.use(limiter);

// Créer le dossier uploads s'il n'existe pas
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('Dossier uploads créé:', uploadsDir);
}

// Static uploads
app.use('/uploads', express.static(uploadsDir));

// Route API alternative pour les images
app.get('/api/images/:filename', (req, res) => {
  const filename = req.params.filename;
  const imagePath = path.join(uploadsDir, filename);
  
  if (fs.existsSync(imagePath)) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Content-Type', 'image/jpeg');
    res.sendFile(imagePath);
  } else {
    res.status(404).json({ message: 'Image non trouvée' });
  }
});

console.log('Dossier uploads configuré:', uploadsDir);
console.log('Contenu du dossier uploads:', fs.readdirSync(uploadsDir));

// Healthcheck
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Middleware de debug pour voir toutes les requêtes
app.use((req, res, next) => {
  console.log(`🌐 ${req.method} ${req.url}`);
  if (req.url.includes('forgot-password')) {
    console.log('🔥 REQUÊTE FORGOT PASSWORD DÉTECTÉE !');
    console.log('📥 Body:', req.body);
    console.log('📋 Headers:', req.headers);
  }
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/utilisateurs', utilisateursRoutes);
app.use('/api/users', gamificationRoutes);
app.use('/api/signalements', signalementsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/plannings', planningsRoutes);
app.use('/api/statistiques', statsRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/quick', quickActivateRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Not Found' });
});

export default app;

