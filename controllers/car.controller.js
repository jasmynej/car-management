/**
 * Car Controller
 * 
 * HTTP request handlers for car-related endpoints.
 * Handles request/response, validation, and error handling.
 */

const CarService = require('../services/car.service');

class CarController {
  /**
   * Get all cars
   * GET /api/cars
   */
  static async getAllCars(req, res) {
    try {
      const options = {
        status: req.query.status,
        make: req.query.make,
        model: req.query.model,
        yearFrom: req.query.yearFrom,
        yearTo: req.query.yearTo,
        priceMin: req.query.priceMin,
        priceMax: req.query.priceMax,
        fuelType: req.query.fuelType,
        limit: req.query.limit,
        offset: req.query.offset,
      };

      const result = await CarService.getAllCars(options);
      
      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      console.error('Error in getAllCars:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve cars',
        error: error.message,
      });
    }
  }

  /**
   * Get car by ID
   * GET /api/cars/:id
   */
  static async getCarById(req, res) {
    try {
      const id = parseInt(req.params.id, 10);
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid car ID',
        });
      }

      const car = await CarService.getCarById(id);
      
      res.status(200).json({
        success: true,
        data: car,
      });
    } catch (error) {
      console.error('Error in getCarById:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve car',
        error: error.message,
      });
    }
  }

  /**
   * Create new car
   * POST /api/cars
   */
  static async createCar(req, res) {
    try {
      const carData = req.body;
      const car = await CarService.createCar(carData);
      
      res.status(201).json({
        success: true,
        message: 'Car created successfully',
        data: car,
      });
    } catch (error) {
      console.error('Error in createCar:', error);
      
      if (error.message.includes('already exists') || 
          error.message.includes('Invalid') ||
          error.message.includes('Missing required')) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to create car',
        error: error.message,
      });
    }
  }

  /**
   * Update car
   * PUT /api/cars/:id
   */
  static async updateCar(req, res) {
    try {
      const id = parseInt(req.params.id, 10);
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid car ID',
        });
      }

      const carData = req.body;
      const car = await CarService.updateCar(id, carData);
      
      res.status(200).json({
        success: true,
        message: 'Car updated successfully',
        data: car,
      });
    } catch (error) {
      console.error('Error in updateCar:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }
      
      if (error.message.includes('Invalid')) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update car',
        error: error.message,
      });
    }
  }

  /**
   * Delete car
   * DELETE /api/cars/:id
   */
  static async deleteCar(req, res) {
    try {
      const id = parseInt(req.params.id, 10);
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid car ID',
        });
      }

      await CarService.deleteCar(id);
      
      res.status(200).json({
        success: true,
        message: 'Car deleted successfully',
      });
    } catch (error) {
      console.error('Error in deleteCar:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }
      
      if (error.message.includes('Cannot delete')) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to delete car',
        error: error.message,
      });
    }
  }

  /**
   * Update car status
   * PATCH /api/cars/:id/status
   */
  static async updateCarStatus(req, res) {
    try {
      const id = parseInt(req.params.id, 10);
      const { status } = req.body;
      
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid car ID',
        });
      }

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Status is required',
        });
      }

      const car = await CarService.updateCarStatus(id, status);
      
      res.status(200).json({
        success: true,
        message: 'Car status updated successfully',
        data: car,
      });
    } catch (error) {
      console.error('Error in updateCarStatus:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }
      
      if (error.message.includes('Invalid')) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to update car status',
        error: error.message,
      });
    }
  }

  /**
   * Get inventory statistics
   * GET /api/cars/stats
   */
  static async getInventoryStats(req, res) {
    try {
      const stats = await CarService.getInventoryStats();
      
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error('Error in getInventoryStats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve inventory statistics',
        error: error.message,
      });
    }
  }

  /**
   * Search cars
   * GET /api/cars/search
   */
  static async searchCars(req, res) {
    try {
      const { q } = req.query;
      
      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query parameter "q" is required',
        });
      }

      const cars = await CarService.searchCars(q);
      
      res.status(200).json({
        success: true,
        data: cars,
        count: cars.length,
      });
    } catch (error) {
      console.error('Error in searchCars:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to search cars',
        error: error.message,
      });
    }
  }
}

module.exports = CarController;
