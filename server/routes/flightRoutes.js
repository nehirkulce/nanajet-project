const express = require('express');
const router = express.Router();
const {
  getFlights,
  getFlightById,
  searchFlights,
  createFlight,
  updateFlight,
  deleteFlight
} = require('../controllers/flightController');
const { protect } = require('../middleware/auth');

router.route('/').get(getFlights).post(protect, createFlight);
router.route('/search').get(searchFlights);
router.route('/:id').get(getFlightById).put(protect, updateFlight).delete(protect, deleteFlight);

module.exports = router;
