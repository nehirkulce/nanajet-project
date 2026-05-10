const Flight = require('../models/Flight');

const checkFlightValidations = async (from_city, to_city, departure_time, arrival_time, flight_id = null) => {
  if (from_city === to_city) {
    throw new Error('From and To cities cannot be the same.');
  }

  const depTime = new Date(departure_time);
  const arrTime = new Date(arrival_time);

  if (arrTime <= depTime) {
    throw new Error('Arrival time must be after departure time.');
  }

  // Same hour block departure from same city
  const depStart = new Date(depTime);
  depStart.setMinutes(0, 0, 0);
  const depEnd = new Date(depTime);
  depEnd.setMinutes(59, 59, 999);

  const depConflictQuery = {
    from_city,
    departure_time: { $gte: depStart, $lte: depEnd }
  };
  if (flight_id) depConflictQuery._id = { $ne: flight_id };
  
  const depConflict = await Flight.findOne(depConflictQuery);
  if (depConflict) {
    throw new Error('Another flight is already scheduled to depart from this city during the same hour block.');
  }

  // Same hour block arrival at same city
  const arrStart = new Date(arrTime);
  arrStart.setMinutes(0, 0, 0);
  const arrEnd = new Date(arrTime);
  arrEnd.setMinutes(59, 59, 999);

  const arrConflictQuery = {
    to_city,
    arrival_time: { $gte: arrStart, $lte: arrEnd }
  };
  if (flight_id) arrConflictQuery._id = { $ne: flight_id };

  const arrConflict = await Flight.findOne(arrConflictQuery);
  if (arrConflict) {
    throw new Error('Another flight is already scheduled to arrive at this city during the same hour block.');
  }
};

const getFlights = async (req, res) => {
  try {
    const flights = await Flight.find({}).populate('from_city').populate('to_city').sort({ departure_time: 1 });
    res.json(flights);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getFlightById = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id).populate('from_city').populate('to_city');
    if (flight) {
      res.json(flight);
    } else {
      res.status(404).json({ message: 'Flight not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const searchFlights = async (req, res) => {
  try {
    const { from, to, date } = req.query;
    let query = {};
    if (from) query.from_city = from;
    if (to) query.to_city = to;
    if (date) {
      const searchDate = new Date(date);
      const startOfDay = new Date(searchDate.getFullYear(), searchDate.getMonth(), searchDate.getDate());
      const endOfDay = new Date(searchDate.getFullYear(), searchDate.getMonth(), searchDate.getDate(), 23, 59, 59, 999);
      query.departure_time = { $gte: startOfDay, $lte: endOfDay };
    }
    const flights = await Flight.find(query).populate('from_city').populate('to_city').sort({ departure_time: 1 });
    res.json(flights);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const createFlight = async (req, res) => {
  try {
    const { flight_id, from_city, to_city, departure_time, arrival_time, price, seats_total } = req.body;
    
    await checkFlightValidations(from_city, to_city, departure_time, arrival_time);

    const flight = new Flight({
      flight_id,
      from_city,
      to_city,
      departure_time,
      arrival_time,
      price,
      seats_total,
      seats_available: seats_total
    });

    const createdFlight = await flight.save();
    res.status(201).json(createdFlight);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateFlight = async (req, res) => {
  try {
    const { from_city, to_city, departure_time, arrival_time, price, seats_total } = req.body;
    const flight = await Flight.findById(req.params.id);

    if (flight) {
      await checkFlightValidations(from_city, to_city, departure_time, arrival_time, flight._id);

      const seatDiff = seats_total - flight.seats_total;
      let newAvailable = flight.seats_available + seatDiff;
      if (newAvailable < 0) throw new Error('Cannot reduce total seats below booked seats count.');

      flight.from_city = from_city;
      flight.to_city = to_city;
      flight.departure_time = departure_time;
      flight.arrival_time = arrival_time;
      flight.price = price;
      flight.seats_total = seats_total;
      flight.seats_available = newAvailable;

      const updatedFlight = await flight.save();
      res.json(updatedFlight);
    } else {
      res.status(404).json({ message: 'Flight not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteFlight = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (flight) {
      await flight.deleteOne();
      res.json({ message: 'Flight removed' });
    } else {
      res.status(404).json({ message: 'Flight not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  getFlights,
  getFlightById,
  searchFlights,
  createFlight,
  updateFlight,
  deleteFlight
};
