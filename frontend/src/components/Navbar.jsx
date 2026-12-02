import { useContext, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Feather, LogOut, PenSquare, BookMarked, Menu, X } from 'lucide-react';
import { getInitials } from '../utils/blogUtils';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-primary-700 font-semibold' : 'text-stone-600 hover:text-stone-950'
    }`;

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-stone-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex justify-between items-center">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group"
        >
          <span className="w-9 h-9 rounded-xl bg-stone-900 text-white flex items-center justify-center shadow-sm group-hover:bg-primary-700 transition-colors">
            <Feather className="w-4 h-4" />
          </span>
          <span className="font-serif text-2xl font-bold tracking-tight text-stone-900">
            Blinkwell
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/" end className={navLinkClass}>
            Discover
          </NavLink>

          {user ? (
            <>
              <NavLink to="/my-blogs" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <BookMarked className="w-4 h-4" />
                  My Blogs
                </span>
              </NavLink>

              <Link
                to="/create"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-900 hover:bg-primary-700 text-white text-sm font-medium shadow-sm transition-all"
              >
                <PenSquare className="w-4 h-4" />
                Write
              </Link>

              <div className="h-5 w-px bg-stone-200" />

              <Link
                to={`/author/${user._id}`}
                title="View your public author page"
                className="inline-flex items-center gap-2 text-sm font-medium text-stone-700 hover:text-stone-950 transition-colors"
              >
                <span className="w-8 h-8 rounded-full bg-primary-100 text-primary-800 font-semibold text-xs flex items-center justify-center border border-primary-200">
                  {getInitials(user.name)}
                </span>
                <span className="max-w-[120px] truncate">{user.name}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-200 hover:bg-stone-100 text-stone-600 hover:text-stone-900 text-sm font-medium transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Sign in
              </NavLink>
              <Link
                to="/register"
                className="px-5 py-2 rounded-full bg-stone-900 hover:bg-primary-700 text-white text-sm font-medium shadow-sm transition-all"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-100 transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-stone-700 hover:text-primary-700"
          >
            Discover
          </Link>
          {user ? (
            <>
              <Link
                to="/my-blogs"
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-stone-700 hover:text-primary-700"
              >
                My Blogs
              </Link>
              <Link
                to="/create"
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-primary-700"
              >
                Write a Story
              </Link>
              <Link
                to={`/author/${user._id}`}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-stone-700 hover:text-primary-700"
              >
                Author Profile ({user.name})
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-left py-2 text-sm font-medium text-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 rounded-xl border border-stone-200 text-sm font-semibold text-stone-700"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-stone-900 text-white text-sm font-semibold"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
