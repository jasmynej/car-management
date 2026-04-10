/**
 * Car Routes
 * 
 * Defines all car-related API endpoints and maps them to controller methods.
 */

const express = require('express');
const CarController = require('../controllers/car.controller');

const router = express.Router();

/**
 * @route   GET /api/cars/stats
 * @desc    Get inventory statistics
 * @access  Public
 */
router.get('/stats', CarController.getInventoryStats);

/**
 * @route   GET /api/cars/search
 * @desc    Search cars by keyword
 * @access  Public
 */
router.get('/search', CarController.searchCars);

/**
 * @route   GET /api/cars
 * @desc    Get all cars with optional filters
 * @access  Public
 * @query   status, make, model, yearFrom, yearTo, priceMin, priceMax, fuelType, limit, offset
 */
router.get('/', CarController.getAllCars);

/**
 * @route   GET /api/cars/:id
 * @desc    Get car by ID
 * @access  Public
 */
router.get('/:id', CarController.getCarById);

/**
 * @route   POST /api/cars
 * @desc    Create a new car
 * @access  Public (should be protected in production)
 */
router.post('/', CarController.createCar);

/**
 * @route   PUT /api/cars/:id
 * @desc    Update car by ID
 * @access  Public (should be protected in production)
 */
router.put('/:id', CarController.updateCar);

/**
 * @route   PATCH /api/cars/:id/status
 * @desc    Update car status
 * @access  Public (should be protected in production)
 */
router.patch('/:id/status', CarController.updateCarStatus);

/**
 * @route   DELETE /api/cars/:id
 * @desc    Delete car by ID
 * @access  Public (should be protected in production)
 */
router.delete('/:id', CarController.deleteCar);

module.exports = router;
