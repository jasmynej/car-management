/**
 * Routes Index
 * 
 * Central router that combines all route modules.
 */

const express = require('express');
const carRoutes = require('./car.routes');

const router = express.Router();

// Health check endpoint
router.get('/health', async (req, res) => {
  const dbConnection = require('../database/connection');
  
  try {
    const dbHealthy = await dbConnection.healthCheck();
    
    res.status(200).json({
      success: true,
      message: 'API is running',
      timestamp: new Date().toISOString(),
      database: dbHealthy ? 'connected' : 'disconnected',
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Service unavailable',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      error: error.message,
    });
  }
});

// Mount route modules
router.use('/cars', carRoutes);

// 404 handler for API routes
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    path: req.originalUrl,
  });
});

module.exports = router;
