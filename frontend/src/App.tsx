import { useState, useEffect } from 'react'
import './App.css'
import { api } from './api'

interface Train {
  id: number;
  trainNumber: string;
  trainName: string;
  source: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  totalSeats: number;
  availableSeats: number;
  price: number;
}

interface User {
  id: number;
  username: string;
  fullName: string;
}

interface Booking {
  id: number;
  train: Train;
  bookingTime: string;
  seatNumber: string;
  status: string;
}

function App() {
  const [trains, setTrains] = useState<Train[]>([]);
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [view, setView] = useState<'home' | 'bookings'>('home');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auth form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let results;
      if (source || destination) {
        results = await api.searchTrains(source, destination);
      } else {
        results = await api.getTrains();
      }
      setTrains(Array.isArray(results) ? results : []);
    } catch (err: any) {
      console.error("Search failed", err);
      setError("Unable to connect to the backend. Please ensure the Spring Boot server is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (trainId: number) => {
    if (!user) {
      setShowAuth(true);
      return;
    }
    try {
      await api.bookTicket(user.id, trainId);
      alert("Ticket booked successfully!");
      // Refresh user bookings if in bookings view
      if (view === 'bookings') fetchBookings();
    } catch (err: any) {
      alert(err.message || "Booking failed");
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      // Mock login for now as backend doesn't have a login endpoint yet, only register and get by username
      try {
        const userData = await api.registerUser({ username, password, email: `${username}@example.com`, fullName: username });
        setUser(userData);
        setShowAuth(false);
      } catch (err) {
        alert("Login failed");
      }
    } else {
      try {
        const userData = await api.registerUser({ username, password, email, fullName });
        setUser(userData);
        setShowAuth(false);
      } catch (err) {
        alert("Registration failed");
      }
    }
  };

  const fetchBookings = async () => {
    if (user) {
      const data = await api.getUserBookings(user.id);
      setBookings(data);
    }
  };

  const handleCancel = async (bookingId: number) => {
    if (!confirm('Are you sure you want to cancel this ticket? This action cannot be undone.')) {
      return;
    }
    try {
      await api.cancelTicket(bookingId);
      alert('Ticket cancelled successfully! The seat has been released.');
      fetchBookings();
    } catch (err: any) {
      alert(err.message || 'Cancellation failed');
    }
  };

  useEffect(() => {
    if (view === 'home') {
      handleSearch();
    } else if (view === 'bookings') {
      fetchBookings();
    }
  }, [view, user]);

  return (
    <div className="app">
      <nav className="navbar">
        <div className="container nav-content">
          <a href="#" className="logo" onClick={() => setView('home')}>
            <span>🚄</span> RLW-IRCTC
          </a>
          <div className="nav-links">
            <button className="btn btn-outline" onClick={() => setView('home')}>Home</button>
            {user ? (
              <>
                <button className="btn btn-outline" onClick={() => setView('bookings')}>My Bookings</button>
                <button className="btn btn-primary" onClick={() => setUser(null)}>Logout ({user.username})</button>
              </>
            ) : (
              <button className="btn btn-primary" onClick={() => setShowAuth(true)}>Login / Sign Up</button>
            )}
          </div>
        </div>
      </nav>

      {view === 'home' ? (
        <main>
          <section className="hero">
            <div className="container">
              <h1>Experience the Golden Age of Rail</h1>
              <p>Book your journey across the nation with elegance and ease.</p>
              <form className="search-box" onSubmit={handleSearch}>
                <div className="input-group">
                  <label>From</label>
                  <input 
                    type="text" 
                    placeholder="Source Station" 
                    value={source} 
                    onChange={(e) => setSource(e.target.value)} 
                  />
                </div>
                <div className="input-group">
                  <label>To</label>
                  <input 
                    type="text" 
                    placeholder="Destination Station" 
                    value={destination} 
                    onChange={(e) => setDestination(e.target.value)} 
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{height: '50px', padding: '0 2rem'}}>
                  {loading ? 'Searching...' : 'Search Trains'}
                </button>
              </form>
              {error && <div className="error-message" style={{color: 'var(--error)', marginTop: '1rem', fontWeight: 'bold'}}>{error}</div>}
            </div>
          </section>

          <section className="results-section">
            <div className="container">
              {trains.length > 0 ? (
                trains.map(train => (
                  <div key={train.id} className="train-card">
                    <div className="train-main-info">
                      <span className="train-number">#{train.trainNumber}</span>
                      <h3>{train.trainName}</h3>
                      <div className="train-route">
                        <div className="station-info">
                          <div className="time">{new Date(train.departureTime).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</div>
                          <div className="station-name">{train.source}</div>
                        </div>
                        <div className="route-arrow">→</div>
                        <div className="station-info">
                          <div className="time">{new Date(train.arrivalTime).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</div>
                          <div className="station-name">{train.destination}</div>
                        </div>
                      </div>
                    </div>
                    <div className="price-book">
                      <div className="price">₹{train.price}</div>
                      <div className="seats-badge">{train.availableSeats} Seats Available</div>
                      <button className="btn btn-primary" onClick={() => handleBook(train.id)}>Book Now</button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <p>No trains found. Try searching for a route!</p>
                </div>
              )}
            </div>
          </section>
        </main>
      ) : (
        <main className="container" style={{padding: '3rem 1.5rem'}}>
          <h2 style={{marginBottom: '2rem'}}>My Bookings</h2>
          <div className="bookings-grid">
            {bookings.length > 0 ? (
              bookings.map(booking => (
                <div key={booking.id} className="booking-card">
                  <div className={`booking-status status-${booking.status.toLowerCase()}`}>
                    {booking.status}
                  </div>
                  <h4>{booking.train.trainName}</h4>
                  <p style={{color: 'var(--text-muted)', fontSize: '0.9rem'}}>#{booking.train.trainNumber} | Seat: {booking.seatNumber}</p>
                  <div style={{marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1rem'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between'}}>
                      <span>From</span>
                      <span>{booking.train.source}</span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between'}}>
                      <span>To</span>
                      <span>{booking.train.destination}</span>
                    </div>
                  </div>
                  {booking.status === 'BOOKED' && (
                    <button
                      className="btn btn-cancel"
                      onClick={() => handleCancel(booking.id)}
                      style={{marginTop: '1rem', width: '100%'}}
                    >
                      Cancel Ticket
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="empty-state" style={{gridColumn: '1/-1'}}>
                <p>You haven't booked any tickets yet.</p>
                <button className="btn btn-outline" onClick={() => setView('home')} style={{marginTop: '1rem'}}>Start Searching</button>
              </div>
            )}
          </div>
        </main>
      )}

      {showAuth && (
        <div className="auth-overlay">
          <div className="auth-modal">
            <button className="close-btn" onClick={() => setShowAuth(false)}>&times;</button>
            <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
            <form className="auth-form" onSubmit={handleAuth}>
              <div className="input-group">
                <label>Username</label>
                <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} />
              </div>
              {!isLogin && (
                <>
                  <div className="input-group">
                    <label>Full Name</label>
                    <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
                  </div>
                  <div className="input-group">
                    <label>Email</label>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </>
              )}
              <div className="input-group">
                <label>Password</label>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary">{isLogin ? 'Login' : 'Sign Up'}</button>
            </form>
            <div className="auth-switch">
              {isLogin ? (
                <>Don't have an account? <span onClick={() => setIsLogin(false)}>Sign Up</span></>
              ) : (
                <>Already have an account? <span onClick={() => setIsLogin(true)}>Login</span></>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
