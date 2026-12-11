require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { connectDB, isMongoConnected } = require('./config/db');
const { seedIfEmpty, dataService } = require('./utils/dataService');
const { ensureProductionData } = require('./utils/productionSetup');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const adminRoutes = require('./routes/adminRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
app.set('trust proxy', 1);

// Middleware
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
if (process.env.NODE_ENV !== 'production') {
  allowedOrigins.push('http://localhost:5173', 'http://127.0.0.1:5173');
}
app.use((req, res, next) => {
  // Same-origin browser requests should work without adding a host to CLIENT_URL.
  const origin = req.get('origin');
  const sameOrigin = !origin || origin === `${req.protocol}://${req.get('host')}`;
  cors({ origin: sameOrigin ? true : allowedOrigins })(req, res, next);
});
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static evidence uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'GramConnect API',
    databaseMode: isMongoConnected() ? 'MongoDB' : 'Demo Persistence Mode (JSON)',
    demoMode: process.env.DEMO_MODE !== 'false',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// Serve built frontend in production / full-stack deployment
const frontendDistDir = path.join(__dirname, '..', 'frontend', 'dist');
const frontendIndexHtml = path.join(frontendDistDir, 'index.html');
if (fs.existsSync(frontendIndexHtml)) {
  app.use(express.static(frontendDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(frontendIndexHtml);
  });
}

// Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be configured in production.');
  }
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE === 'false') {
    const requiredAdminSettings = ['ADMIN_NAME', 'ADMIN_EMAIL', 'ADMIN_MOBILE', 'ADMIN_VILLAGE', 'ADMIN_PASSWORD'];
    const missing = requiredAdminSettings.filter((key) => !process.env[key]);
    if (missing.length) throw new Error(`Configure ${missing.join(', ')} to create the initial administrator.`);
    if (process.env.ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
    if (!/^[6-9]\d{9}$/.test(process.env.ADMIN_MOBILE)) throw new Error('ADMIN_MOBILE must be a valid 10-digit Indian mobile number.');
  }

  const connected = await connectDB();
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_MODE === 'false' && !connected) {
    throw new Error('MongoDB is required when DEMO_MODE=false. Configure MONGO_URI and check database network access.');
  }
  if (process.env.DEMO_MODE !== 'false') {
    await seedIfEmpty(false);
  } else if (isMongoConnected()) {
    await ensureProductionData();
    const existingAdmin = await dataService.findUserByEmail(process.env.ADMIN_EMAIL);
    if (!existingAdmin) {
      await dataService.createUser({
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        mobile: process.env.ADMIN_MOBILE,
        village: process.env.ADMIN_VILLAGE,
        password: process.env.ADMIN_PASSWORD,
        role: 'admin',
        isMobileVerified: true
      });
      console.log('[Setup] Created the initial administrator account.');
    }
  }
  app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`  GramConnect Server running on http://localhost:${PORT}`);
    console.log(`  Database Mode: ${isMongoConnected() ? 'MongoDB' : 'Demo Persistence Mode'}`);
    console.log(`==================================================\n`);
  });
}

startServer().catch((error) => {
  console.error('[Startup] GramConnect could not start:', error.message);
  process.exit(1);
});

