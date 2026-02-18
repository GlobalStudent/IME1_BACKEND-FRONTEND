import { useState, useEffect } from 'react';
import { LayoutDashboard, Car, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function CarCard({ car }) {
  // Backend fields: make, model, year (Car model)
  const make = car.make || 'Unknown Brand';
  const model = car.model || 'Unknown Model';
  const year = car.year || '';

  const title = [make, model, year].filter(Boolean).join(' ').trim();

  const description =
    car.description ||
    (car.year ? `Model year: ${car.year}` : 'No additional details');

  return (
    <div className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200">
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <Car className="w-5 h-5 text-indigo-600" />
          </div>
          <h3 className="font-semibold text-slate-800 truncate">{title}</h3>
        </div>
        <p className="text-sm text-slate-600 line-clamp-2">{description}</p>
      </div>
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const { logout, isAdmin, userId } = useAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCars = async () => {
    let cancelled = false;
    setLoading(true);
    try {
      const { data } = await api.get('/api/cars');
      console.log('Incoming Vehicles:', data);
      const list = Array.isArray(data) ? data : data?.cars ?? data?.data ?? [];
      console.log('Parsed vehicle list:', list);
      console.log('Logged-in user ID:', userId);
      if (!cancelled) {
        setCars(list);
        setError('');
        
        // Error handling: If lists are empty, log raw data and user ID
        if (list.length === 0) {
          console.log('No vehicles found. Raw data:', data);
          console.log('Logged-in user ID for matching:', userId);
        }
      }
    } catch (err) {
      if (cancelled) return;
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        // Unauthorized: clear auth state and send user to login
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Failed to load cars');
    } finally {
      if (!cancelled) setLoading(false);
    }
    return () => { cancelled = true; };
  };

  useEffect(() => {
    fetchCars();

    // Listen for car data refresh events (triggered when car is added/updated/deleted)
    const handleRefresh = () => {
      fetchCars();
    };
    window.addEventListener('cars-refresh', handleRefresh);

    return () => {
      window.removeEventListener('cars-refresh', handleRefresh);
    };
  }, []);

  // Helper function to get owner ID from car object (handles id vs _id matching)
  // Backend sends owner_id as populated object with _id or id, or as direct ObjectId/string
  const getOwnerId = (car) => {
    // Handle populated owner_id object (can have _id or id)
    if (car.owner_id) {
      if (car.owner_id._id) return String(car.owner_id._id);
      if (car.owner_id.id) return String(car.owner_id.id);
      // Direct ObjectId or string
      return String(car.owner_id);
    }
    return null;
  };

  // Normalize user ID for comparison (handle both id and _id)
  const getCurrentUserId = () => {
    if (!userId) return null;
    return String(userId);
  };

  // Strict filtering according to rules:
  // 1. Public Cars: is_private: false AND owner_id != logged-in user
  // 2. My Public Cars: is_private: false AND owner_id == logged-in user
  // 3. My Private Cars: is_private: true AND owner_id == logged-in user
  const currentUserId = getCurrentUserId();
  
  const publicCars = isAdmin
    ? cars.filter((c) => {
        if (c.is_private !== false) return false;
        const ownerId = getOwnerId(c);
        return ownerId != null && currentUserId != null && ownerId !== currentUserId;
      })
    : cars.filter((c) => c.is_private === false);

  const myPublicCars = isAdmin
    ? cars.filter((c) => {
        if (c.is_private !== false) return false;
        const ownerId = getOwnerId(c);
        return ownerId != null && currentUserId != null && ownerId === currentUserId;
      })
    : [];

  const myPrivateCars = isAdmin
    ? cars.filter((c) => {
        if (c.is_private !== true) return false;
        const ownerId = getOwnerId(c);
        return ownerId != null && currentUserId != null && ownerId === currentUserId;
      })
    : [];

  // Error handling: Log when lists are empty for debugging
  useEffect(() => {
    if (!loading && !error) {
      if (publicCars.length === 0 && myPublicCars.length === 0 && myPrivateCars.length === 0 && cars.length > 0) {
        console.log('Filtering issue detected:');
        console.log('Raw cars data:', cars);
        console.log('Logged-in user ID:', currentUserId);
        console.log('Sample car owner_id:', cars[0]?.owner_id);
      }
    }
  }, [loading, error, cars, publicCars.length, myPublicCars.length, myPrivateCars.length, currentUserId]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-slate-800">Dashboard</span>
          </div>
          <nav className="flex items-center gap-2">
            {isAdmin && (
              <Link
                to="/admin"
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Admin Panel
              </Link>
            )}
            <button
              onClick={logout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 bg-slate-200 rounded-xl animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 text-red-700 px-4 py-3 mb-6">{error}</div>
        )}

        {!loading && !error && (
          <>
            {/* Public Cars - For admins: cars owned by others; For users: all public cars */}
            <section>
              <h1 className="text-2xl font-bold text-slate-800 mb-2">
                {isAdmin ? 'Public Cars' : 'Public cars'}
              </h1>
              <p className="text-slate-600 mb-6">
                {isAdmin
                  ? 'Public vehicles owned by other admins. Available to all users.'
                  : 'Cars available to all users.'}
              </p>

              {publicCars.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-12 text-center text-slate-500">
                  No vehicles yet
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {publicCars.map((car) => (
                    <CarCard key={car.id} car={car} />
                  ))}
                </div>
              )}
            </section>

            {/* Admin-only sections */}
            {isAdmin && (
              <>
                {/* My Public Cars */}
                <section className="mt-10">
                  <h2 className="text-xl font-semibold text-slate-800 mb-2">My Public Cars</h2>
                  <p className="text-slate-600 mb-6">
                    Public vehicles you created. Visible to all users.
                  </p>

                  {myPublicCars.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-12 text-center text-slate-500">
                      No vehicles yet
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {myPublicCars.map((car) => (
                        <CarCard key={car.id} car={car} />
                      ))}
                    </div>
                  )}
                </section>

                {/* My Private Cars */}
                <section className="mt-10">
                  <h2 className="text-xl font-semibold text-slate-800 mb-2">My Private Cars</h2>
                  <p className="text-slate-600 mb-6">
                    Private vehicles only you can see and manage. Not visible to regular users.
                  </p>

                  {myPrivateCars.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-12 text-center text-slate-500">
                      No vehicles yet
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {myPrivateCars.map((car) => (
                        <CarCard key={car.id} car={car} />
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
