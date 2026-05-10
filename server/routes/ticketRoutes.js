const express = require('express');
const router = express.Router();
const { createTicket, getTickets, getTicketsByEmail, getBookedSeats } = require('../controllers/ticketController');
const { protect } = require('../middleware/auth');

router.route('/').post(createTicket).get(protect, getTickets);
router.route('/flight/:flight_id/seats').get(getBookedSeats);
router.route('/:email').get(getTicketsByEmail);

module.exports = router;
