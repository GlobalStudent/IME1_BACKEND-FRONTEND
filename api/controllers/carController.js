const Car = require('../models/Car');

/**
 * @desc    List cars - Send user all vehicles with is_private: false AND all vehicles whose owner_id equals their ID
 * @route   GET /api/cars
 * @returns Array of cars with owner_id populated (includes owner_id._id for frontend filtering)
 */
const listCars = async (req, res) => {
  try {
    // Query: $or: [{ is_private: false }, { owner_id: req.user.id }]
    // This sends: all public vehicles + all vehicles (public or private) owned by the user
    const query = {
      $or: [
        { is_private: false },
        { owner_id: req.user.id || req.user._id }, // Use id if available, fallback to _id
      ],
    };

    // Populate owner_id to include owner details and ensure owner_id._id is available
    const cars = await Car.find(query).populate('owner_id', 'name surname username');
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

/**
 * @desc    Get single car - same visibility as list
 * @route   GET /api/cars/:id
 */
const getCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).populate('owner_id', 'name surname username');
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    const isAdmin = req.user.user_type === 'admin';
    const ownerId = car.owner_id._id || car.owner_id;
    const canSee = !car.is_private || (isAdmin && ownerId.equals(req.user._id));

    if (!canSee) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json(car);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

/**
 * @desc    Create car - admin only
 * @route   POST /api/cars
 * @returns Created car with owner_id populated (owner_id set from req.user.id)
 */
const createCar = async (req, res) => {
  try {
    const { make, model, year, is_private } = req.body;

    if (!make || !model || !year) {
      return res.status(400).json({
        message: 'Please provide make, model and year',
      });
    }

    // owner_id is set from req.user.id (the logged-in admin's ID)
    // Use id if available, fallback to _id for compatibility
    const ownerId = req.user.id || req.user._id;
    const car = await Car.create({
      make,
      model,
      year: Number(year),
      is_private: is_private === true || is_private === 'true',
      owner_id: ownerId,
    });

    // Populate owner_id to include owner details and ensure owner_id._id is available
    const populated = await Car.findById(car._id).populate('owner_id', 'name surname username');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

/**
 * @desc    Update car - admin only, and only if owner_id matches
 * @route   PUT /api/cars/:id
 */
const updateCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    if (!car.owner_id.equals(req.user._id)) {
      return res.status(403).json({ message: 'You can only update vehicles you created' });
    }

    const { make, model, year, is_private } = req.body;
    if (make != null) car.make = make;
    if (model != null) car.model = model;
    if (year != null) car.year = Number(year);
    if (typeof is_private === 'boolean') car.is_private = is_private;

    await car.save();
    const populated = await Car.findById(car._id).populate('owner_id', 'name surname username');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

/**
 * @desc    Delete car - admin only, and only if owner_id matches
 * @route   DELETE /api/cars/:id
 */
const deleteCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    if (!car.owner_id.equals(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete vehicles you created' });
    }

    await Car.findByIdAndDelete(req.params.id);
    res.json({ message: 'Car deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

module.exports = {
  listCars,
  getCar,
  createCar,
  updateCar,
  deleteCar,
};
