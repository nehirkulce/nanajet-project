import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ViewBookings() {
  const [tickets, setTickets] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await api.get('/tickets');
        setTickets(res.data);
      } catch (err) {
        if (err.response?.status === 401) navigate('/admin/login');
      }
    };
    fetchTickets();
  }, [navigate]);

  return (
    <div className="container">
      <h2 className="mb-4">Ticket Bookings</h2>
      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Passenger Name</th>
              <th>Email</th>
              <th>Flight ID</th>
              <th>Route</th>
              <th>Date</th>
              <th>Seat</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(ticket => (
              <tr key={ticket._id}>
                <td>{ticket.ticket_id}</td>
                <td>{ticket.passenger_name} {ticket.passenger_surname}</td>
                <td>{ticket.passenger_email}</td>
                <td>{ticket.flight_id.flight_id}</td>
                <td>{ticket.flight_id.from_city.city_name} to {ticket.flight_id.to_city.city_name}</td>
                <td>{new Date(ticket.flight_id.departure_time).toLocaleDateString('tr-TR')}</td>
                <td>{ticket.seat_number || '-'}</td>
              </tr>
            ))}
            {tickets.length === 0 && <tr><td colSpan="7" className="text-center" style={{ padding: '2rem' }}>No bookings found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
