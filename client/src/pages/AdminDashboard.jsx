import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function AdminDashboard() {
  const [flights, setFlights] = useState([]);
  const [cities, setCities] = useState([]);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [formData, setFormData] = useState({
    flight_id: '',
    from_city: '',
    to_city: '',
    departure_time: '',
    arrival_time: '',
    price: '',
    seats_total: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchFlights();
    fetchCities();
  }, []);

  const fetchFlights = async () => {
    try {
      const res = await api.get('/flights');
      setFlights(res.data);
    } catch (err) {
      if (err.response?.status === 401) navigate('/admin/login');
    }
  };

  const fetchCities = async () => {
    try {
      const res = await api.get('/cities');
      setCities(res.data);
    } catch (err) {}
  };

  const toLocalISOString = (date) => {
    const d = new Date(date);
    const pad = (n) => (n < 10 ? '0' + n : n);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const handleEdit = (flight) => {
    setEditId(flight._id);
    setFormData({
      flight_id: flight.flight_id,
      from_city: flight.from_city._id,
      to_city: flight.to_city._id,
      departure_time: toLocalISOString(flight.departure_time),
      arrival_time: toLocalISOString(flight.arrival_time),
      price: flight.price,
      seats_total: flight.seats_total
    });
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this flight?')) {
      try {
        await api.delete(`/flights/${id}`);
        fetchFlights();
      } catch (err) {
        alert('Error deleting flight');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) {
        await api.put(`/flights/${editId}`, formData);
      } else {
        await api.post('/flights', formData);
      }
      setShowForm(false);
      setEditId(null);
      fetchFlights();
      setFormData({
        flight_id: '', from_city: '', to_city: '', departure_time: '', arrival_time: '', price: '', seats_total: ''
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save flight. Check validations.');
    }
  };

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-4">
        <h2>Flight Management</h2>
        <button className="btn btn-primary" onClick={() => {
          setShowForm(!showForm);
          setEditId(null);
          setFormData({ flight_id: '', from_city: '', to_city: '', departure_time: '', arrival_time: '', price: '', seats_total: '' });
        }}>
          {showForm ? 'Cancel' : 'Add New Flight'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <h3 className="mb-4">{editId ? 'Edit Flight' : 'Add New Flight'}</h3>
          {error && <p className="text-error mb-4">{error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="search-grid">
              <div className="form-group">
                <label className="form-label">Flight ID (e.g. TK101)</label>
                <input required type="text" className="form-control" value={formData.flight_id} onChange={e => setFormData({...formData, flight_id: e.target.value})} disabled={!!editId} />
              </div>
              <div className="form-group">
                <label className="form-label">From City</label>
                <select required className="form-control" value={formData.from_city} onChange={e => setFormData({...formData, from_city: e.target.value})}>
                  <option value="">Select City</option>
                  {cities.map(c => <option key={c._id} value={c._id}>{c.city_name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">To City</label>
                <select required className="form-control" value={formData.to_city} onChange={e => setFormData({...formData, to_city: e.target.value})}>
                  <option value="">Select City</option>
                  {cities.map(c => <option key={c._id} value={c._id}>{c.city_name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Departure Time</label>
                <input required type="datetime-local" className="form-control" value={formData.departure_time} onChange={e => setFormData({...formData, departure_time: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Arrival Time</label>
                <input required type="datetime-local" className="form-control" value={formData.arrival_time} onChange={e => setFormData({...formData, arrival_time: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Price (₺)</label>
                <input required type="number" className="form-control" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Total Seats</label>
                <input required type="number" className="form-control" value={formData.seats_total} onChange={e => setFormData({...formData, seats_total: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary mt-4">Save Flight</button>
          </form>
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Flight ID</th>
              <th>From</th>
              <th>To</th>
              <th>Departure</th>
              <th>Arrival</th>
              <th>Price</th>
              <th>Seats (Avail/Total)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {flights.map(flight => (
              <tr key={flight._id}>
                <td>{flight.flight_id}</td>
                <td>{flight.from_city.city_name}</td>
                <td>{flight.to_city.city_name}</td>
                <td>{new Date(flight.departure_time).toLocaleString('tr-TR')}</td>
                <td>{new Date(flight.arrival_time).toLocaleString('tr-TR')}</td>
                <td>₺{flight.price}</td>
                <td>{flight.seats_available} / {flight.seats_total}</td>
                <td>
                  <button className="btn btn-outline" style={{ marginRight: '0.5rem', padding: '0.25rem 0.5rem' }} onClick={() => handleEdit(flight)}>Edit</button>
                  <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(flight._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {flights.length === 0 && <tr><td colSpan="8" className="text-center">No flights available.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
