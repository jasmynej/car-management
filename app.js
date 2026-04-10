/**
 * Express Application Setup
 * 
 * Configures Express app with middleware, routes, and error handling.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const appConfig = require('./config/app.config');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./middleware/logger');

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors(appConfig.cors));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom request logger
app.use(logger);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Car Inventory Management System API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      cars: '/api/cars',
      stats: '/api/cars/stats',
      search: '/api/cars/search',
    },
  });
});

// API routes
app.use(appConfig.apiPrefix, routes);

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
