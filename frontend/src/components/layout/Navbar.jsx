import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import { HiOutlineMenuAlt3, HiX } from "react-icons/hi";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `nav-link ${isActive ? "nav-link-active font-bold" : ""}`;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-brand-200 bg-white/80 backdrop-blur-xl shadow-[0_2px_10px_rgba(0,0,0,0.02)]"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 z-10">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 shadow-sm">
            <span className="text-lg font-bold text-white">R</span>
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-brand-900">
            Rent<span className="apple-text">ique</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" className={linkClass} end>
            <span className="btn-ghost">Home</span>
          </NavLink>
          <NavLink to="/explore" className={linkClass}>
            <span className="btn-ghost">Explore</span>
          </NavLink>
          {user && (
            <NavLink to="/booking" className={linkClass}>
              <span className="btn-ghost">Booking</span>
            </NavLink>
          )}
          {user && (
            <NavLink to={user.role === "admin" ? "/admin" : "/dashboard"} className={linkClass}>
              <span className="btn-ghost">Dashboard</span>
            </NavLink>
          )}
        </div>

        {/* Desktop Auth */}
        <div className="hidden items-center gap-3 md:flex">
          {!user ? (
            <>
              <Link to="/login" className="btn-ghost">Sign In</Link>
              <Link to="/signup" className="btn-primary !py-2.5 !px-5">Create Account</Link>
            </>
          ) : (
            <button onClick={handleLogout} className="btn-outline !py-2.5" type="button">
              Logout
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="relative z-10 rounded-lg p-2 text-brand-700 transition hover:text-brand-900 md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          type="button"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <HiX size={24} /> : <HiOutlineMenuAlt3 size={24} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-b border-brand-200 bg-white/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 pb-6 pt-2">
              <NavLink to="/" className={linkClass} end>
                <span className="block rounded-xl px-4 py-3 hover:bg-brand-50">Home</span>
              </NavLink>
              <NavLink to="/explore" className={linkClass}>
                <span className="block rounded-xl px-4 py-3 hover:bg-brand-50">Explore</span>
              </NavLink>
              {user && (
                <NavLink to="/booking" className={linkClass}>
                  <span className="block rounded-xl px-4 py-3 hover:bg-brand-50">Booking</span>
                </NavLink>
              )}
              {user && (
                <NavLink to={user.role === "admin" ? "/admin" : "/dashboard"} className={linkClass}>
                  <span className="block rounded-xl px-4 py-3 hover:bg-brand-50">Dashboard</span>
                </NavLink>
              )}
              <div className="mt-3 flex flex-col gap-2">
                {!user ? (
                  <>
                    <Link to="/login" className="btn-ghost w-full justify-center border border-brand-200">Sign In</Link>
                    <Link to="/signup" className="btn-primary w-full justify-center">Create Account</Link>
                  </>
                ) : (
                  <button onClick={handleLogout} className="btn-outline w-full" type="button">Logout</button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
