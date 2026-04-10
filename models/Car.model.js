/**
 * Car Model
 * 
 * Data access layer for cars table.
 * Provides CRUD operations and business queries for car inventory.
 */

const dbConnection = require('../database/connection');

class CarModel {
  /**
   * Get all cars with optional filtering and pagination
   * @param {Object} filters - Filter criteria
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Array>} List of cars
   */
  static async findAll(filters = {}, pagination = { limit: 100, offset: 0 }) {
    let query = `
      SELECT 
        c.*,
        json_agg(
          json_build_object(
            'id', ci.id,
            'image_url', ci.image_url,
            'is_primary', ci.is_primary,
            'display_order', ci.display_order
          ) ORDER BY ci.display_order
        ) FILTER (WHERE ci.id IS NOT NULL) as images
      FROM cars c
      LEFT JOIN car_images ci ON c.id = ci.car_id
      WHERE 1=1
    `;
    
    const params = [];
    let paramCount = 1;

    // Apply filters
    if (filters.status) {
      query += ` AND c.status = $${paramCount}`;
      params.push(filters.status);
      paramCount++;
    }

    if (filters.make) {
      query += ` AND LOWER(c.make) = LOWER($${paramCount})`;
      params.push(filters.make);
      paramCount++;
    }

    if (filters.model) {
      query += ` AND LOWER(c.model) = LOWER($${paramCount})`;
      params.push(filters.model);
      paramCount++;
    }

    if (filters.yearFrom) {
      query += ` AND c.year >= $${paramCount}`;
      params.push(filters.yearFrom);
      paramCount++;
    }

    if (filters.yearTo) {
      query += ` AND c.year <= $${paramCount}`;
      params.push(filters.yearTo);
      paramCount++;
    }

    if (filters.priceMin) {
      query += ` AND c.price >= $${paramCount}`;
      params.push(filters.priceMin);
      paramCount++;
    }

    if (filters.priceMax) {
      query += ` AND c.price <= $${paramCount}`;
      params.push(filters.priceMax);
      paramCount++;
    }

    if (filters.fuelType) {
      query += ` AND c.fuel_type = $${paramCount}`;
      params.push(filters.fuelType);
      paramCount++;
    }

    query += ` GROUP BY c.id ORDER BY c.created_at DESC`;
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(pagination.limit, pagination.offset);

    const result = await dbConnection.query(query, params);
    return result.rows;
  }

  /**
   * Get total count of cars matching filters
   * @param {Object} filters - Filter criteria
   * @returns {Promise<number>} Total count
   */
  static async count(filters = {}) {
    let query = 'SELECT COUNT(*) FROM cars WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (filters.status) {
      query += ` AND status = $${paramCount}`;
      params.push(filters.status);
      paramCount++;
    }

    if (filters.make) {
      query += ` AND LOWER(make) = LOWER($${paramCount})`;
      params.push(filters.make);
      paramCount++;
    }

    const result = await dbConnection.query(query, params);
    return parseInt(result.rows[0].count, 10);
  }

  /**
   * Find car by ID
   * @param {number} id - Car ID
   * @returns {Promise<Object|null>} Car object or null
   */
  static async findById(id) {
    const query = `
      SELECT 
        c.*,
        json_agg(
          json_build_object(
            'id', ci.id,
            'image_url', ci.image_url,
            'is_primary', ci.is_primary,
            'display_order', ci.display_order
          ) ORDER BY ci.display_order
        ) FILTER (WHERE ci.id IS NOT NULL) as images
      FROM cars c
      LEFT JOIN car_images ci ON c.id = ci.car_id
      WHERE c.id = $1
      GROUP BY c.id
    `;
    
    const result = await dbConnection.query(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Find car by VIN
   * @param {string} vin - Vehicle Identification Number
   * @returns {Promise<Object|null>} Car object or null
   */
  static async findByVin(vin) {
    const query = 'SELECT * FROM cars WHERE vin = $1';
    const result = await dbConnection.query(query, [vin]);
    return result.rows[0] || null;
  }

  /**
   * Create a new car
   * @param {Object} carData - Car data
   * @returns {Promise<Object>} Created car
   */
  static async create(carData) {
    const query = `
      INSERT INTO cars (
        vin, make, model, year, color, mileage, price, cost,
        transmission, fuel_type, engine_size, horsepower, doors, seats,
        status, description, features, location, date_acquired
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19
      ) RETURNING *
    `;

    const params = [
      carData.vin,
      carData.make,
      carData.model,
      carData.year,
      carData.color || null,
      carData.mileage || 0,
      carData.price,
      carData.cost || null,
      carData.transmission,
      carData.fuelType,
      carData.engineSize || null,
      carData.horsepower || null,
      carData.doors || null,
      carData.seats || null,
      carData.status || 'available',
      carData.description || null,
      carData.features ? JSON.stringify(carData.features) : null,
      carData.location || null,
      carData.dateAcquired || new Date(),
    ];

    const result = await dbConnection.query(query, params);
    return result.rows[0];
  }

  /**
   * Update car by ID
   * @param {number} id - Car ID
   * @param {Object} carData - Updated car data
   * @returns {Promise<Object|null>} Updated car or null
   */
  static async update(id, carData) {
    const fields = [];
    const params = [];
    let paramCount = 1;

    // Build dynamic update query
    const allowedFields = [
      'make', 'model', 'year', 'color', 'mileage', 'price', 'cost',
      'transmission', 'fuelType', 'engineSize', 'horsepower', 'doors',
      'seats', 'status', 'description', 'features', 'location', 'dateSold'
    ];

    const fieldMapping = {
      fuelType: 'fuel_type',
      engineSize: 'engine_size',
      dateSold: 'date_sold'
    };

    for (const field of allowedFields) {
      if (carData[field] !== undefined) {
        const dbField = fieldMapping[field] || field;
        fields.push(`${dbField} = $${paramCount}`);
        
        if (field === 'features') {
          params.push(JSON.stringify(carData[field]));
        } else {
          params.push(carData[field]);
        }
        paramCount++;
      }
    }

    if (fields.length === 0) {
      return await this.findById(id);
    }

    params.push(id);
    const query = `
      UPDATE cars 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await dbConnection.query(query, params);
    return result.rows[0] || null;
  }

  /**
   * Delete car by ID
   * @param {number} id - Car ID
   * @returns {Promise<boolean>} True if deleted
   */
  static async delete(id) {
    const query = 'DELETE FROM cars WHERE id = $1 RETURNING id';
    const result = await dbConnection.query(query, [id]);
    return result.rowCount > 0;
  }

  /**
   * Update car status
   * @param {number} id - Car ID
   * @param {string} status - New status
   * @returns {Promise<Object|null>} Updated car
   */
  static async updateStatus(id, status) {
    const query = `
      UPDATE cars 
      SET status = $1, date_sold = CASE WHEN $1 = 'sold' THEN CURRENT_DATE ELSE date_sold END
      WHERE id = $2
      RETURNING *
    `;
    
    const result = await dbConnection.query(query, [status, id]);
    return result.rows[0] || null;
  }

  /**
   * Get inventory statistics
   * @returns {Promise<Object>} Inventory stats
   */
  static async getStatistics() {
    const query = `
      SELECT 
        COUNT(*) as total_cars,
        COUNT(*) FILTER (WHERE status = 'available') as available_cars,
        COUNT(*) FILTER (WHERE status = 'sold') as sold_cars,
        COUNT(*) FILTER (WHERE status = 'reserved') as reserved_cars,
        AVG(price) FILTER (WHERE status = 'available') as avg_price,
        SUM(price) FILTER (WHERE status = 'available') as total_inventory_value
      FROM cars
    `;
    
    const result = await dbConnection.query(query);
    return result.rows[0];
  }
}

module.exports = CarModel;
