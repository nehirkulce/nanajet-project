const Ticket = require('../models/Ticket');
const Flight = require('../models/Flight');

const createTicket = async (req, res) => {
  try {
    const { passenger_name, passenger_surname, passenger_email, flight_id } = req.body;
    let { seat_number } = req.body;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(passenger_email)) {
      return res.status(400).json({ message: 'Invalid email address format' });
    }

    const flight = await Flight.findById(flight_id);
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }

    if (flight.seats_available <= 0) {
      return res.status(400).json({ message: 'No seats available for this flight' });
    }

    if (seat_number) {
      seat_number = seat_number.toUpperCase();
      const seatRegex = /^\d+[A-Z]$/;
      if (!seatRegex.test(seat_number)) {
        return res.status(400).json({ message: 'Invalid seat number format. Must be row number followed by letter (e.g. 1A).' });
      }

      const existingTicket = await Ticket.findOne({ flight_id, seat_number });
      if (existingTicket) {
        return res.status(400).json({ message: 'This seat is already booked. Please choose another seat.' });
      }
    }

    const ticket_id = 'TKT-' + Math.random().toString(36).substr(2, 9).toUpperCase();

    const ticket = new Ticket({
      ticket_id,
      passenger_name,
      passenger_surname,
      passenger_email,
      flight_id,
      seat_number
    });

    await ticket.save();

    flight.seats_available -= 1;
    await flight.save();

    const populatedTicket = await Ticket.findById(ticket._id).populate('flight_id').populate({
      path: 'flight_id',
      populate: { path: 'from_city to_city' }
    });

    res.status(201).json(populatedTicket);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({}).populate({
      path: 'flight_id',
      populate: { path: 'from_city to_city' }
    });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getTicketsByEmail = async (req, res) => {
  try {
    const tickets = await Ticket.find({ passenger_email: req.params.email }).populate({
      path: 'flight_id',
      populate: { path: 'from_city to_city' }
    });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getBookedSeats = async (req, res) => {
  try {
    const tickets = await Ticket.find({ flight_id: req.params.flight_id }, 'seat_number');
    const bookedSeats = tickets.map(t => t.seat_number).filter(s => s);
    res.json(bookedSeats);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  createTicket,
  getTickets,
  getTicketsByEmail,
  getBookedSeats
};
