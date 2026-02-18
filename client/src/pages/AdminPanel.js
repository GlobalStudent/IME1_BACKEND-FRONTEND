import { useState, useEffect } from 'react';
import { Shield, Plus, Pencil, Trash2, X, Wrench, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function CarFormModal({ open, onClose, onSuccess, editCar = null }) {
  const [make, setMake] = useState(editCar?.make ?? '');
  const [model, setModel] = useState(editCar?.model ?? '');
  const [year, setYear] = useState(editCar?.year ?? '');
  const [isPrivate, setIsPrivate] = useState(editCar?.is_private ?? false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEdit = Boolean(editCar?.id);

  useEffect(() => {
    if (open) {
      setMake(editCar?.make ?? '');
      setModel(editCar?.model ?? '');
      setYear(editCar?.year ?? '');
      setIsPrivate(editCar?.is_private ?? false);
      setError('');
    }
  }, [open, editCar]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        make: make.trim(),
        model: model.trim(),
        year: Number(year),
        is_private: isPrivate,
      };

      if (!payload.make || !payload.model || !payload.year) {
        throw new Error('Please provide make, model and year');
      }

      let response;
      if (isEdit) {
        response = await api.put(`/api/cars/${editCar.id}`, payload);
      } else {
        response = await api.post('/api/cars', payload);
      }

      // Real-time sync: As soon as vehicle addition receives successful (201 Created) response,
      // automatically update vehicle lists in both Dashboard and Admin Panel
      if (response.status === 201 || response.status === 200) {
        // Call success callback to refresh Admin Panel list immediately
        onSuccess?.();
        
        // Dispatch refresh event for Dashboard to update instantly (without page refresh)
        window.dispatchEvent(new Event('cars-refresh'));
      }
      
      onClose();
    } catch (err) {
      // Log full error for debugging
      console.log('Add/Update car error:', err.response?.data || err.message || err);
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          'Request failed'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <Wrench className="w-5 h-5 text-amber-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800">
              {isEdit ? 'Edit car' : 'Add car'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Make</label>
            <input
              type="text"
              value={make}
              onChange={(e) => setMake(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none"
              placeholder="Opel"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Model</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none"
              placeholder="Corsa"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              required
              min="1900"
              max={new Date().getFullYear() + 1}
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none"
              placeholder="2026"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_private"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
            />
            <label htmlFor="is_private" className="text-sm text-slate-700">
              Private (only visible to you in admin)
            </label>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg bg-amber-600 text-white font-medium hover:bg-amber-700 disabled:opacity-50"
            >
              {loading ? 'Saving…' : isEdit ? 'Save' : 'Add car'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UserFormModal({ open, onClose }) {
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('user');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (open) {
      // Reset form when modal opens
      setName('');
      setSurname('');
      setUsername('');
      setPassword('');
      setUserType('user');
      setError('');
      setSuccessMessage('');
    }
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        surname: surname.trim(),
        username: username.trim(),
        password: password,
        user_type: userType,
      };

      if (!payload.name || !payload.surname || !payload.username || !payload.password) {
        throw new Error('Please provide all required fields');
      }

      if (payload.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      const response = await api.post('/api/auth/users', payload);

      if (response.status === 201) {
        // Display success message
        setSuccessMessage('The requested user has been successfully created');
        
        // Clear the form
        setName('');
        setSurname('');
        setUsername('');
        setPassword('');
        setUserType('user');
        
        // Close modal after 2 seconds
        setTimeout(() => {
          setSuccessMessage('');
          onClose();
        }, 2000);
      }
    } catch (err) {
      console.log('Create user error:', err.response?.data || err.message || err);
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          'Failed to create user'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800">Add New User</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">{error}</div>
          )}
          {successMessage && (
            <div className="rounded-lg bg-green-50 text-green-700 text-sm px-4 py-3">
              {successMessage}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              placeholder="John"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Surname</label>
            <input
              type="text"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              placeholder="Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              placeholder="johndoe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              placeholder="••••••••"
            />
            <p className="text-xs text-slate-500 mt-1">Password must be at least 6 characters</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">User Type</label>
            <select
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none bg-white"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Creating…' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AdminPanel() {
  const { userId, logout, isAdmin } = useAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [userModalOpen, setUserModalOpen] = useState(false);

  // Helper function to get owner ID from car object (handles id vs _id matching)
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

  // Normalize user ID for comparison
  const getCurrentUserId = () => {
    if (!userId) return null;
    return String(userId);
  };

  const fetchCars = async () => {
    try {
      const { data } = await api.get('/api/cars');
      const list = Array.isArray(data) ? data : data?.cars ?? data?.data ?? [];
      const currentUserId = getCurrentUserId();
      
      // Admin panel: ONLY vehicles whose owner_id equals logged-in user (regardless of is_private)
      const ownCars = list.filter((car) => {
        const ownerId = getOwnerId(car);
        return ownerId != null && currentUserId != null && ownerId === currentUserId;
      });
      
      setCars(ownCars);
      setError('');
      
      // Error handling: If list is empty, print raw data and logged-in user ID
      if (ownCars.length === 0 && list.length > 0) {
        console.log('Admin Panel: No matching vehicles found.');
        console.log('Raw vehicles data:', list);
        console.log('Logged-in user ID:', currentUserId);
        console.log('Sample vehicle owner_id:', list[0]?.owner_id);
      } else if (ownCars.length === 0 && list.length === 0) {
        console.log('Admin Panel: No vehicles returned from backend.');
        console.log('Raw backend response:', data);
        console.log('Logged-in user ID:', currentUserId);
      }
    } catch (err) {
      console.log('Fetch cars error:', err.response?.data || err.message || err);
      setError(err.response?.data?.message || 'Failed to load cars');
    } finally {
      setLoading(false);
    }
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
  }, [userId]);

  const isOwnCar = (car) => {
    const ownerId = getOwnerId(car);
    const currentUserId = getCurrentUserId();
    return ownerId != null && currentUserId != null && ownerId === currentUserId;
  };

  const handleDelete = async (car) => {
    if (!window.confirm(`Delete "${car.make} ${car.model}"?`)) return;
    try {
      const response = await api.delete(`/api/cars/${car.id}`);
      
      // Immediately clear/update the list if deletion is successful
      if (response.status === 200) {
        // Remove the deleted car from local state immediately
        setCars((prevCars) => prevCars.filter((c) => c.id !== car.id));
        
        // Then refresh from server to ensure consistency
        fetchCars();
        
        // Dispatch refresh event for Dashboard to update instantly
        window.dispatchEvent(new Event('cars-refresh'));
      }
    } catch (err) {
      console.log('Delete car error:', err.response?.data || err.message || err);
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-slate-800">Admin Panel</span>
          </div>
          <nav className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Dashboard
            </Link>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">All cars</h1>
            <p className="text-slate-600 mt-0.5">
              Public cars and your private cars. Edit or delete only your own.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={() => setUserModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700"
              >
                <UserPlus className="w-4 h-4" />
                Add New User
              </button>
            )}
            <button
              onClick={() => {
                setEditingCar(null);
                setModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-600 text-white font-medium hover:bg-amber-700"
            >
              <Plus className="w-4 h-4" />
              Add car
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 text-red-700 px-4 py-3 mb-4">{error}</div>
        )}

        {loading && (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="h-12 bg-slate-100 animate-pulse" />
            <div className="divide-y divide-slate-100">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-14 bg-white animate-pulse" />
              ))}
            </div>
          </div>
        )}

        {!loading && (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Make & model</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Year</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700">Visibility</th>
                    <th className="px-4 py-3 text-sm font-semibold text-slate-700 w-24">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cars.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                        No cars yet. Add one with the button above.
                      </td>
                    </tr>
                  ) : (
                    cars.map((car) => (
                      <tr
                        key={car.id}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50"
                      >
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {[car.make, car.model].filter(Boolean).join(' ') || '—'}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 max-w-xs truncate">
                          {car.year || '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                              car.is_private
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {car.is_private ? 'Private' : 'Public'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {isOwnCar(car) ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => {
                                  setEditingCar(car);
                                  setModalOpen(true);
                                }}
                                className="p-2 rounded-lg text-slate-600 hover:bg-slate-200"
                                title="Edit"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(car)}
                                className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-sm">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <CarFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingCar(null);
        }}
        onSuccess={fetchCars}
        editCar={editingCar}
      />

      {isAdmin && (
        <UserFormModal
          open={userModalOpen}
          onClose={() => {
            setUserModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

export default AdminPanel;
