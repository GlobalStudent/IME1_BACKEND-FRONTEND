import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Wrench, LogIn, UserPlus, LayoutDashboard, Shield } from 'lucide-react';

function Home() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-100 mb-6">
          <Wrench className="w-8 h-8 text-indigo-600" />
        </div>
        <h1 className="text-4xl font-bold text-slate-800">Tools</h1>
        <p className="mt-3 text-lg text-slate-600">Manage and browse tools.</p>

        {isAuthenticated ? (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200"
            >
              <LayoutDashboard className="w-5 h-5" />
              Dashboard
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-600 text-white font-medium hover:bg-amber-700 shadow-lg shadow-amber-200"
              >
                <Shield className="w-5 h-5" />
                Admin Panel
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 shadow-lg shadow-indigo-200"
            >
              <LogIn className="w-5 h-5" />
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-slate-200 text-slate-700 font-medium hover:bg-slate-50"
            >
              <UserPlus className="w-5 h-5" />
              Register
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
