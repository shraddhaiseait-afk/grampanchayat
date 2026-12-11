require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { connectDB, isMongoConnected } = require('./config/db');
const { seedIfEmpty } = require('./utils/dataService');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const adminRoutes = require('./routes/adminRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'] : '*',
    credentials: true
  })
);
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
  await connectDB();
  if (process.env.DEMO_MODE !== 'false') {
    await seedIfEmpty(false);
  }
  app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`  GramConnect Server running on http://localhost:${PORT}`);
    console.log(`  Database Mode: ${isMongoConnected() ? 'MongoDB' : 'Demo Persistence Mode'}`);
    console.log(`==================================================\n`);
  });
}

startServer();
