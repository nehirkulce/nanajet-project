import { Link, useNavigate } from 'react-router-dom';

const StrawberryIcon = ({ size = 40 }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Body*/}
    <path
      d="M 26 40 C 10 52, 6 75, 22 92 C 32 103, 43 110, 50 112 C 57 110, 68 103, 78 92 C 94 75, 90 52, 74 40"
      stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round"
    />
    {/* Crown / calyx*/}
    <path
      d="M 50 8 L 44 24 L 28 14 L 36 30 L 18 34 L 32 40 L 24 52 L 50 40 L 76 52 L 68 40 L 82 34 L 64 30 L 72 14 L 56 24 Z"
      fill="currentColor" stroke="none"
    />
    {/* Seeds*/}
    <path d="M 37 52 C 34 56, 34 60, 37 63 C 40 60, 40 56, 37 52 Z" fill="currentColor" />
    <path d="M 63 52 C 60 56, 60 60, 63 63 C 66 60, 66 56, 63 52 Z" fill="currentColor" />
    <path d="M 26 66 C 23 70, 23 74, 26 77 C 29 74, 29 70, 26 66 Z" fill="currentColor" />
    <path d="M 50 64 C 47 68, 47 72, 50 75 C 53 72, 53 68, 50 64 Z" fill="currentColor" />
    <path d="M 74 66 C 71 70, 71 74, 74 77 C 77 74, 77 70, 74 66 Z" fill="currentColor" />
    <path d="M 36 82 C 33 86, 33 90, 36 93 C 39 90, 39 86, 36 82 Z" fill="currentColor" />
    <path d="M 64 82 C 61 86, 61 90, 64 93 C 67 90, 67 86, 64 82 Z" fill="currentColor" />
    <path d="M 50 94 C 47 98, 47 102, 50 105 C 53 102, 53 98, 50 94 Z" fill="currentColor" />
  </svg>
);

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('adminToken');

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="logo">
          <StrawberryIcon size={38} />
          NanaJet
        </Link>
        <div className="nav-links">
          <Link to="/">♫ Search Flights</Link>
          {token ? (
            <>
              <Link to="/admin/dashboard">♪ Flights</Link>
              <Link to="/admin/bookings">♫ Bookings</Link>
              <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.25rem 0.75rem' }}>♪ Logout</button>
            </>
          ) : (
            <Link to="/admin/login" className="btn btn-primary" style={{ padding: '0.25rem 0.75rem' }}>♪ Admin</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
