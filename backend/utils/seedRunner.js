require('dotenv').config();
const { connectDB } = require('../config/db');
const { seedIfEmpty } = require('./dataService');

(async () => {
  await connectDB();
  await seedIfEmpty(true);
  console.log('[SeedRunner] Completed successfully.');
  process.exit(0);
})();
