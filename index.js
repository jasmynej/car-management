/**
 * Application Entry Point
 * 
 * Initializes database connection and starts the Express server.
 */

const app = require('./app');
const appConfig = require('./config/app.config');
const dbConnection = require('./database/connection');

const PORT = appConfig.port;

/**
 * Start the server
 */
async function startServer() {
  try {
    console.log('\n========================================');
    console.log('Car Inventory Management System');
    console.log('========================================\n');

    // Initialize database connection
    console.log('Initializing database connection...');
    await dbConnection.connect();
    console.log('');

    // Start Express server
    app.listen(PORT, () => {
      console.log(`✓ Server is running on port ${PORT}`);
      console.log(`✓ Environment: ${appConfig.env}`);
      console.log(`✓ API Base URL: http://localhost:${PORT}${appConfig.apiPrefix}`);
      console.log('');
      console.log('Available endpoints:');
      console.log(`  - GET  http://localhost:${PORT}/`);
      console.log(`  - GET  http://localhost:${PORT}${appConfig.apiPrefix}/health`);
      console.log(`  - GET  http://localhost:${PORT}${appConfig.apiPrefix}/cars`);
      console.log(`  - GET  http://localhost:${PORT}${appConfig.apiPrefix}/cars/:id`);
      console.log(`  - POST http://localhost:${PORT}${appConfig.apiPrefix}/cars`);
      console.log(`  - PUT  http://localhost:${PORT}${appConfig.apiPrefix}/cars/:id`);
      console.log(`  - DELETE http://localhost:${PORT}${appConfig.apiPrefix}/cars/:id`);
      console.log('');
      console.log('========================================\n');
    });

  } catch (error) {
    console.error('\n✗ Failed to start server:');
    console.error(error.message);
    console.error('\nStack trace:', error.stack);
    process.exit(1);
  }
}

/**
 * Graceful shutdown handler
 */
process.on('SIGINT', async () => {
  console.log('\n\nReceived SIGINT, shutting down gracefully...');
  
  try {
    await dbConnection.disconnect();
    console.log('Server shut down successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  console.log('\n\nReceived SIGTERM, shutting down gracefully...');
  
  try {
    await dbConnection.disconnect();
    console.log('Server shut down successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});

// Start the server
startServer();
