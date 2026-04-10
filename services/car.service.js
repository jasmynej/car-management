/**
 * Car Service
 * 
 * Business logic layer for car operations.
 * Handles validation, business rules, and orchestrates model operations.
 */

const CarModel = require('../models/Car.model');

class CarService {
  /**
   * Get all cars with filtering and pagination
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Cars with metadata
   */
  static async getAllCars(options = {}) {
    const filters = {
      status: options.status,
      make: options.make,
      model: options.model,
      yearFrom: options.yearFrom,
      yearTo: options.yearTo,
      priceMin: options.priceMin,
      priceMax: options.priceMax,
      fuelType: options.fuelType,
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => 
      filters[key] === undefined && delete filters[key]
    );

    const pagination = {
      limit: parseInt(options.limit, 10) || 50,
      offset: parseInt(options.offset, 10) || 0,
    };

    const [cars, total] = await Promise.all([
      CarModel.findAll(filters, pagination),
      CarModel.count(filters),
    ]);

    return {
      data: cars,
      metadata: {
        total,
        limit: pagination.limit,
        offset: pagination.offset,
        count: cars.length,
      },
    };
  }

  /**
   * Get car by ID
   * @param {number} id - Car ID
   * @returns {Promise<Object>} Car object
   * @throws {Error} If car not found
   */
  static async getCarById(id) {
    const car = await CarModel.findById(id);
    
    if (!car) {
      throw new Error(`Car with ID ${id} not found`);
    }

    return car;
  }

  /**
   * Create a new car
   * @param {Object} carData - Car data
   * @returns {Promise<Object>} Created car
   * @throws {Error} If validation fails or VIN already exists
   */
  static async createCar(carData) {
    // Validate required fields
    this.validateCarData(carData);

    // Check if VIN already exists
    const existingCar = await CarModel.findByVin(carData.vin);
    if (existingCar) {
      throw new Error(`Car with VIN ${carData.vin} already exists`);
    }

    // Validate year
    const currentYear = new Date().getFullYear();
    if (carData.year < 1900 || carData.year > currentYear + 1) {
      throw new Error(`Invalid year: ${carData.year}`);
    }

    // Validate price
    if (carData.price <= 0) {
      throw new Error('Price must be greater than 0');
    }

    return await CarModel.create(carData);
  }

  /**
   * Update car
   * @param {number} id - Car ID
   * @param {Object} carData - Updated car data
   * @returns {Promise<Object>} Updated car
   * @throws {Error} If car not found or validation fails
   */
  static async updateCar(id, carData) {
    // Check if car exists
    const existingCar = await CarModel.findById(id);
    if (!existingCar) {
      throw new Error(`Car with ID ${id} not found`);
    }

    // Validate year if provided
    if (carData.year) {
      const currentYear = new Date().getFullYear();
      if (carData.year < 1900 || carData.year > currentYear + 1) {
        throw new Error(`Invalid year: ${carData.year}`);
      }
    }

    // Validate price if provided
    if (carData.price !== undefined && carData.price <= 0) {
      throw new Error('Price must be greater than 0');
    }

    const updatedCar = await CarModel.update(id, carData);
    
    if (!updatedCar) {
      throw new Error(`Failed to update car with ID ${id}`);
    }

    return updatedCar;
  }

  /**
   * Delete car
   * @param {number} id - Car ID
   * @returns {Promise<boolean>} True if deleted
   * @throws {Error} If car not found or cannot be deleted
   */
  static async deleteCar(id) {
    // Check if car exists
    const existingCar = await CarModel.findById(id);
    if (!existingCar) {
      throw new Error(`Car with ID ${id} not found`);
    }

    // Business rule: Don't delete sold cars
    if (existingCar.status === 'sold') {
      throw new Error('Cannot delete a sold car. Consider archiving instead.');
    }

    const deleted = await CarModel.delete(id);
    
    if (!deleted) {
      throw new Error(`Failed to delete car with ID ${id}`);
    }

    return true;
  }

  /**
   * Update car status
   * @param {number} id - Car ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated car
   * @throws {Error} If validation fails
   */
  static async updateCarStatus(id, status) {
    const validStatuses = ['available', 'sold', 'reserved', 'maintenance'];
    
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}. Must be one of: ${validStatuses.join(', ')}`);
    }

    const car = await CarModel.findById(id);
    if (!car) {
      throw new Error(`Car with ID ${id} not found`);
    }

    return await CarModel.updateStatus(id, status);
  }

  /**
   * Get inventory statistics
   * @returns {Promise<Object>} Statistics
   */
  static async getInventoryStats() {
    return await CarModel.getStatistics();
  }

  /**
   * Search cars by keyword
   * @param {string} keyword - Search keyword
   * @returns {Promise<Array>} Matching cars
   */
  static async searchCars(keyword) {
    // This is a simplified search - can be enhanced with full-text search
    const filters = {};
    const allCars = await CarModel.findAll(filters, { limit: 1000, offset: 0 });
    
    const lowerKeyword = keyword.toLowerCase();
    return allCars.filter(car => 
      car.make.toLowerCase().includes(lowerKeyword) ||
      car.model.toLowerCase().includes(lowerKeyword) ||
      car.vin.toLowerCase().includes(lowerKeyword) ||
      (car.description && car.description.toLowerCase().includes(lowerKeyword))
    );
  }

  /**
   * Validate car data
   * @param {Object} carData - Car data to validate
   * @throws {Error} If validation fails
   */
  static validateCarData(carData) {
    const requiredFields = ['vin', 'make', 'model', 'year', 'price', 'transmission', 'fuelType'];
    
    for (const field of requiredFields) {
      if (!carData[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Validate VIN format (basic check - 17 characters)
    if (carData.vin.length !== 17) {
      throw new Error('VIN must be exactly 17 characters');
    }

    // Validate transmission type
    const validTransmissions = ['manual', 'automatic', 'cvt', 'dct'];
    if (!validTransmissions.includes(carData.transmission)) {
      throw new Error(`Invalid transmission type: ${carData.transmission}`);
    }

    // Validate fuel type
    const validFuelTypes = ['gasoline', 'diesel', 'electric', 'hybrid', 'plugin_hybrid'];
    if (!validFuelTypes.includes(carData.fuelType)) {
      throw new Error(`Invalid fuel type: ${carData.fuelType}`);
    }
  }
}

module.exports = CarService;
