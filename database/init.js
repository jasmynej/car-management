/**
 * Database Initialization Script
 * 
 * Initializes the database schema by executing the SQL schema file.
 * Run this script to set up the database tables and initial data.
 * 
 * Usage: node src/database/init.js
 */

const fs = require('fs').promises;
const path = require('path');
const dbConnection = require('./connection');

async function initializeDatabase() {
  console.log('\n=== Database Initialization Started ===\n');

  try {
    // Connect to database
    await dbConnection.connect();

    // Read schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    console.log(`Reading schema from: ${schemaPath}`);
    
    const schemaSql = await fs.readFile(schemaPath, 'utf8');
    
    // Execute schema
    console.log('Executing database schema...');
    await dbConnection.query(schemaSql);
    
    console.log('\n✓ Database schema created successfully');
    console.log('✓ Tables created:');
    console.log('  - cars');
    console.log('  - car_images');
    console.log('  - customers');
    console.log('  - employees');
    console.log('  - sales');
    console.log('  - service_records');
    console.log('\n✓ Sample data inserted');
    console.log('\n=== Database Initialization Completed ===\n');

  } catch (error) {
    console.error('\n✗ Database initialization failed:');
    console.error(error.message);
    console.error('\nStack trace:', error.stack);
    process.exit(1);
  } finally {
    // Close connection
    await dbConnection.disconnect();
  }
}

// Run initialization if this script is executed directly
if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;
