import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function FlightDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [flight, setFlight] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  
  const [formData, setFormData] = useState({
    passenger_name: '',
    passenger_surname: '',
    passenger_email: '',
    seat_number: ''
  });

  const [paymentData, setPaymentData] = useState({
    card_name: '',
    card_number: '',
    card_expiry: '',
    card_cvv: ''
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFlightDetails = async () => {
      try {
        const res = await api.get(`/flights/${id}`);
        setFlight(res.data);
        
        const seatRes = await api.get(`/tickets/flight/${id}/seats`);
        setBookedSeats(seatRes.data);
      } catch (err) {
        setError('Failed to load flight details.');
      }
    };
    fetchFlightDetails();
  }, [id]);

  const validatePayment = () => {
    const cardNameTrimmed = paymentData.card_name.trim();
    if (!cardNameTrimmed || cardNameTrimmed.split(/\s+/).length < 2) {
      return 'Please enter the full name on the card.';
    }

    if (!/^\d{16}$/.test(paymentData.card_number.replace(/\s+/g, ''))) return 'Card number must be exactly 16 digits.';
    
    if (!paymentData.card_expiry.trim()) return 'Expiry date is required.';
    if (paymentData.card_expiry.length !== 5 || !paymentData.card_expiry.includes('/')) return 'Expiry date must be in MM/YY format.';
    
    const [monthStr, yearStr] = paymentData.card_expiry.split('/');
    const month = parseInt(monthStr, 10);
    const year = parseInt(yearStr, 10) + 2000;
    
    if (month < 1 || month > 12) return 'Expiry month must be between 01 and 12.';

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return 'Card is expired. Please enter a valid expiry date.';
    }

    if (!/^\d{3}$/.test(paymentData.card_cvv.trim())) return 'CVV must be exactly 3 digits.';
    return null;
  };

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 2) {
      val = val.substring(0, 2) + '/' + val.substring(2, 4);
    }
    setPaymentData({ ...paymentData, card_expiry: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.passenger_email)) {
      setError('Please enter a valid email address.');
      return window.scrollTo(0, 0);
    }

    if (!formData.seat_number) {
      setError('Please select a seat.');
      return window.scrollTo(0, 0);
    }

    const paymentError = validatePayment();
    if (paymentError) {
      setError(`Payment Error: ${paymentError}`);
      return window.scrollTo(0, 0);
    }

    setLoading(true);
    try {
      const res = await api.post('/tickets', {
        ...formData,
        flight_id: id
      });
      navigate('/booking-confirmation', { state: { ticket: res.data } });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book ticket.');
      const seatRes = await api.get(`/tickets/flight/${id}/seats`);
      setBookedSeats(seatRes.data);
      window.scrollTo(0, 0);
    } finally {
      setLoading(false);
    }
  };

  const renderSeats = () => {
    if (!flight) return null;
    const seats = [];
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    let count = 0;
    
    for (let r = 1; count < flight.seats_total; r++) {
      for (let c = 0; c < 6 && count < flight.seats_total; c++) {
        const seatId = `${r}${letters[c]}`;
        const isBooked = bookedSeats.includes(seatId);
        const isSelected = formData.seat_number === seatId;
        
        seats.push(
          <div key={seatId} style={{ marginRight: c === 2 ? '2rem' : '0' }}>
            <button
              type="button"
              className={`seat-btn ${isSelected ? 'selected' : ''}`}
              disabled={isBooked}
              onClick={() => setFormData({ ...formData, seat_number: isSelected ? '' : seatId })}
            >
              {seatId}
            </button>
          </div>
        );
        count++;
      }
    }
    return (
      <div className="seat-grid mb-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, auto)', gap: '0.5rem', justifyContent: 'center' }}>
        {seats}
      </div>
    );
  };

  if (!flight) return <div className="spinner"></div>;

  return (
    <div className="container">
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        
        {/* 1. Show Flight Details */}
        <div className="card mb-4">
          <h2 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Flight Details</h2>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-muted">From</p>
              <h3>{flight.from_city.city_name}</h3>
              <p>{new Date(flight.departure_time).toLocaleString('tr-TR')}</p>
            </div>
            <div>
              <p className="text-muted">To</p>
              <h3>{flight.to_city.city_name}</h3>
              <p>{new Date(flight.arrival_time).toLocaleString('tr-TR')}</p>
            </div>
          </div>
          <div className="mt-4 pt-4 flex justify-between" style={{ borderTop: '1px solid var(--border)' }}>
            <p><strong>Price:</strong> ₺{flight.price}</p>
            <p><strong>Available Seats:</strong> {flight.seats_available} / {flight.seats_total}</p>
          </div>
        </div>

        {error && <div className="card mb-4 text-error" style={{ border: '1px solid var(--error)' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          
          <div className="card mb-4">
            <h2 style={{ marginBottom: '1rem' }}>Passenger Information</h2>
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input 
                type="text" required className="form-control"
                value={formData.passenger_name}
                onChange={e => setFormData({...formData, passenger_name: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input 
                type="text" required className="form-control"
                value={formData.passenger_surname}
                onChange={e => setFormData({...formData, passenger_surname: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input 
                type="email" required className="form-control"
                value={formData.passenger_email}
                onChange={e => setFormData({...formData, passenger_email: e.target.value})}
              />
            </div>
          </div>

          {/* 3. Seat Selection */}
          <div className="card mb-4">
            <h2 style={{ marginBottom: '1rem' }}>Seat Selection</h2>
            <p className="text-muted mb-4 text-center">
              Selected seat: <strong className="text-primary">{formData.seat_number || 'None'}</strong>
            </p>
            {renderSeats()}
          </div>

          {/* 4. Fake Payment Form */}
          <div className="card mb-4">
            <h2 style={{ marginBottom: '1rem' }}>Payment Details</h2>
            <div className="form-group">
              <label className="form-label">Cardholder Name</label>
              <input 
                type="text" className="form-control"
                value={paymentData.card_name}
                onChange={e => setPaymentData({...paymentData, card_name: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Card Number (16 digits)</label>
              <input 
                type="text" maxLength="16" className="form-control"
                value={paymentData.card_number}
                onChange={e => setPaymentData({...paymentData, card_number: e.target.value.replace(/\D/g, '')})}
              />
            </div>
            <div className="search-grid">
              <div className="form-group">
                <label className="form-label">Expiry Date (MM/YY)</label>
                <input 
                  type="text" placeholder="MM/YY" maxLength="5" className="form-control"
                  value={paymentData.card_expiry}
                  onChange={handleExpiryChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">CVV (3 digits)</label>
                <input 
                  type="text" maxLength="3" className="form-control"
                  value={paymentData.card_cvv}
                  onChange={e => setPaymentData({...paymentData, card_cvv: e.target.value.replace(/\D/g, '')})}
                />
              </div>
            </div>
          </div>

          {/* 5. Submit */}
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', height: '50px', fontSize: '1.125rem' }}
            disabled={loading || flight.seats_available <= 0}
          >
            {loading ? 'Processing...' : `Book Now`}
          </button>
        </form>
      </div>
    </div>
  );
}
