const express = require('express');
const router = express.Router();
const {
  listCars,
  getCar,
  createCar,
  updateCar,
  deleteCar,
} = require('../controllers/carController');
const { protect, requireAdmin } = require('../middleware/auth');

// All car routes require authentication
router.use(protect);

// Listing: filtered by role (user vs admin) in controller
router.get('/', listCars);
router.get('/:id', getCar);

// Creation: admin only
router.post('/', requireAdmin, createCar);

// Update/Delete: admin only, and only own vehicles (checked in controller)
router.put('/:id', requireAdmin, updateCar);
router.delete('/:id', requireAdmin, deleteCar);

module.exports = router;
