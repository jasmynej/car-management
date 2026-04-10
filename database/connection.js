/**
 * Database Connection Manager
 * 
 * Manages PostgreSQL connection pool using pg library.
 * Implements singleton pattern to ensure single connection pool instance.
 */

const { Pool } = require('pg');
const dbConfig = require('../config/database.config');

class DatabaseConnection {
  constructor() {
    if (DatabaseConnection.instance) {
      return DatabaseConnection.instance;
    }

    this.pool = null;
    DatabaseConnection.instance = this;
  }

  /**
   * Initialize database connection pool
   * @returns {Pool} PostgreSQL connection pool
   */
  async connect() {
    if (this.pool) {
      console.log('Database pool already exists, reusing connection.');
      return this.pool;
    }

    try {
      this.pool = new Pool({
        host: dbConfig.host,
        port: dbConfig.port,
        database: dbConfig.database,
        user: dbConfig.user,
        password: dbConfig.password,
        min: dbConfig.pool.min,
        max: dbConfig.pool.max,
        idleTimeoutMillis: dbConfig.pool.idleTimeoutMillis,
        connectionTimeoutMillis: dbConfig.pool.connectionTimeoutMillis,
        ssl: dbConfig.ssl,
      });

      // Test the connection
      const client = await this.pool.connect();
      console.log('✓ Database connection established successfully');
      console.log(`  Host: ${dbConfig.host}:${dbConfig.port}`);
      console.log(`  Database: ${dbConfig.database}`);
      client.release();

      // Handle pool errors
      this.pool.on('error', (err) => {
        console.error('Unexpected error on idle client', err);
        process.exit(-1);
      });

      return this.pool;
    } catch (error) {
      console.error('✗ Failed to connect to database:', error.message);
      throw error;
    }
  }

  /**
   * Get the connection pool instance
   * @returns {Pool|null} PostgreSQL connection pool or null if not connected
   */
  getPool() {
    if (!this.pool) {
      throw new Error('Database pool not initialized. Call connect() first.');
    }
    return this.pool;
  }

  /**
   * Execute a query
   * @param {string} text - SQL query text
   * @param {Array} params - Query parameters
   * @returns {Promise<Object>} Query result
   */
  async query(text, params) {
    const start = Date.now();
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      console.log('Executed query', { text, duration, rows: result.rowCount });
      return result;
    } catch (error) {
      console.error('Query error:', error.message);
      throw error;
    }
  }

  /**
   * Get a client from the pool for transactions
   * @returns {Promise<PoolClient>} Database client
   */
  async getClient() {
    return await this.pool.connect();
  }

  /**
   * Close all connections in the pool
   * @returns {Promise<void>}
   */
  async disconnect() {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      console.log('✓ Database connection pool closed');
    }
  }

  /**
   * Check database connection health
   * @returns {Promise<boolean>} True if connection is healthy
   */
  async healthCheck() {
    try {
      const result = await this.pool.query('SELECT NOW()');
      return result.rows.length > 0;
    } catch (error) {
      console.error('Database health check failed:', error.message);
      return false;
    }
  }
}

// Export singleton instance
const dbConnection = new DatabaseConnection();
module.exports = dbConnection;
