import { useLocation, Link, Navigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

export default function BookingConfirmation() {
  const location = useLocation();
  const ticket = location.state?.ticket;

  if (!ticket) return <Navigate to="/" />;

  return (
    <div className="container">
      <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <div className="card">
          <CheckCircle size={64} color="var(--success)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ marginBottom: '1rem', color: 'var(--success)' }}>Booking Confirmed!</h2>
          <p className="text-muted mb-4">Your ticket has been successfully booked. Have a great flight!</p>
          
          <div style={{ textAlign: 'left', background: 'var(--background)', padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Ticket Details</h3>
            <p><strong>Ticket ID:</strong> {ticket.ticket_id}</p>
            <p><strong>Passenger:</strong> {ticket.passenger_name} {ticket.passenger_surname}</p>
            <p><strong>Email:</strong> {ticket.passenger_email}</p>
            {ticket.seat_number && <p><strong>Seat:</strong> {ticket.seat_number}</p>}
            
            <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', margin: '1.5rem 0 1rem' }}>Flight Details</h3>
            <p><strong>Flight ID:</strong> {ticket.flight_id.flight_id}</p>
            <p><strong>Route:</strong> {ticket.flight_id.from_city.city_name} to {ticket.flight_id.to_city.city_name}</p>
            <p><strong>Departure:</strong> {new Date(ticket.flight_id.departure_time).toLocaleString('tr-TR')}</p>
            <p><strong>Arrival:</strong> {new Date(ticket.flight_id.arrival_time).toLocaleString('tr-TR')}</p>
            <p><strong>Price:</strong> ₺{ticket.flight_id.price}</p>
          </div>

          <Link to="/" className="btn btn-primary mt-4">Return Home</Link>
        </div>
      </div>
    </div>
  );
}
