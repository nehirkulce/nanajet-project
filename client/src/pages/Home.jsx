import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, PlaneTakeoff, PlaneLanding, Calendar } from 'lucide-react';
import api from '../services/api';

export default function Home() {
  const [cities, setCities] = useState([]);
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [date, setDate] = useState('');
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await api.get('/cities');
        setCities(res.data);
      } catch (error) {
        console.error('Error fetching cities', error);
      }
    };
    const fetchAllFlights = async () => {
      setLoading(true);
      try {
        const res = await api.get('/flights');
        setFlights(res.data);
      } catch (err) {
        console.error('Error fetching flights', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCities();
    fetchAllFlights();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.get('/flights/search', {
        params: { from: fromCity, to: toCity, date }
      });
      setFlights(res.data);
      setSearched(true);
    } catch (error) {
      console.error('Error searching flights', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div>
      <section className="hero">
        <div className="container">
          <h1>Welcome to NanaJet!</h1>
        </div>
      </section>

      <div className="container">
        <form className="search-box" onSubmit={handleSearch}>
          <div className="search-grid">
            <div className="form-group mb-0">
              <label className="form-label flex items-center gap-2">
                <PlaneTakeoff size={16} /> From
              </label>
              <select
                className="form-control"
                value={fromCity}
                onChange={(e) => setFromCity(e.target.value)}
              >
                <option value="">Select City</option>
                {cities.map(city => (
                  <option key={city._id} value={city._id}>{city.city_name}</option>
                ))}
              </select>
            </div>

            <div className="form-group mb-0">
              <label className="form-label flex items-center gap-2">
                <PlaneLanding size={16} /> To
              </label>
              <select
                className="form-control"
                value={toCity}
                onChange={(e) => setToCity(e.target.value)}
              >
                <option value="">Select City</option>
                {cities.map(city => (
                  <option key={city._id} value={city._id}>{city.city_name}</option>
                ))}
              </select>
            </div>

            <div className="form-group mb-0">
              <label className="form-label flex items-center gap-2">
                <Calendar size={16} /> Date
              </label>
              <input
                type="date"
                className="form-control"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: '42px' }}>
              <Search size={18} /> Search
            </button>
          </div>
        </form>

        {loading ? (
          <div className="spinner"></div>
        ) : (
          <div className="mt-4">
            {searched && flights.length === 0 && (
              <div className="text-center text-muted mt-4">
                <h3>No flights found for this route and date.</h3>
                <p>Please try a different search criteria.</p>
              </div>
            )}

            {flights.map(flight => (
              <div key={flight._id} className="flight-item">
                <div className="flight-times">
                  <div className="time-block">
                    <h3>{formatTime(flight.departure_time)}</h3>
                    <p>{flight.from_city.city_name}</p>
                  </div>
                  <div className="flight-duration">
                    <span>Flight {flight.flight_id}</span>
                  </div>
                  <div className="time-block">
                    <h3>{formatTime(flight.arrival_time)}</h3>
                    <p>{flight.to_city.city_name}</p>
                  </div>
                </div>

                <div className="flight-price">
                  <p>{flight.seats_available} seats left</p>
                  <h2>₺{flight.price}</h2>
                  <button
                    className="btn btn-primary mt-4"
                    onClick={() => navigate(`/flight/${flight._id}`)}
                    disabled={flight.seats_available <= 0}
                  >
                    {flight.seats_available > 0 ? 'Book Now' : 'Sold Out'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
