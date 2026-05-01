import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import api from "../api/client";
import { useAuth } from "../hooks/useAuth";
import EmptyState from "../components/common/EmptyState";
import { formatCurrency, formatDate, resolveImage } from "../utils/format";
import { HiOutlineMail, HiOutlinePhone, HiOutlineShoppingBag } from "react-icons/hi";

const statusColors = {
  pending: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  confirmed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  returned: "bg-blue-50 text-blue-700 border border-blue-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function DashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [bookingRes, profileRes] = await Promise.all([api.get("/bookings"), api.get("/users/profile")]);
        setBookings(bookingRes.data.bookings || []);
        setProfile(profileRes.data.user);
      } catch {
        toast.error("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-card bg-white border border-brand-200 animate-pulse p-12">
          <div className="h-8 w-48 rounded-lg bg-brand-100" />
          <div className="mt-4 h-4 w-72 rounded-lg bg-brand-50" />
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-brand-200 bg-white p-8 shadow-sm sm:p-10"
      >
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-100 opacity-50 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-3xl font-bold text-white shadow-lg">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-brand-900">Welcome, {user?.name}</h1>
            <p className="mt-1 text-brand-700">Manage your profile and booking history.</p>
            {profile && (
              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-2 text-brand-700">
                  <HiOutlineMail className="text-brand-500" size={16} />
                  <span>{profile.email}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-2 text-brand-700">
                  <HiOutlinePhone className="text-brand-500" size={16} />
                  <span>{profile.phone || "Not provided"}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Bookings */}
      <div>
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 border border-brand-100">
            <HiOutlineShoppingBag size={20} />
          </div>
          <h2 className="font-display text-2xl font-bold text-brand-900">Booking History</h2>
        </div>
        
        {bookings.length === 0 ? (
          <EmptyState title="No bookings yet" subtitle="Your confirmed rentals will appear here." />
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
            className="grid gap-4"
          >
            {bookings.map((booking) => {
              const firstItem = booking.items[0];
              const moreCount = booking.items.length - 1;
              
              return (
                <motion.article
                  key={booking._id}
                  variants={fadeUp}
                  className="group relative flex flex-col sm:flex-row items-start sm:items-center gap-5 overflow-hidden rounded-2xl border border-brand-200 bg-white p-4 sm:p-5 shadow-sm transition-all hover:border-brand-300 hover:shadow-md"
                >
                  {/* Thumbnail Image */}
                  {firstItem?.clothId && (
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-brand-100 bg-brand-50">
                      <img 
                        src={resolveImage(firstItem.clothId.imageUrl)} 
                        alt={firstItem.clothId.title} 
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" 
                        onError={e => { e.target.src = "https://via.placeholder.com/100"; }} 
                      />
                    </div>
                  )}

                  {/* Booking Details */}
                  <div className="flex-1 space-y-2 w-full sm:w-auto">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-brand-900">Order #{booking._id.slice(-6).toUpperCase()}</h3>
                      <span className={`badge ${statusColors[booking.status] || "bg-brand-50 text-brand-700 border border-brand-200"}`}>
                        {booking.status}
                      </span>
                    </div>
                    <div className="text-sm text-brand-700 space-y-1">
                      <p>
                        <span className="font-medium text-brand-900">{formatDate(booking.createdAt)}</span>
                      </p>
                      <p className="line-clamp-1">
                        {firstItem?.clothId?.title || "Unknown Item"} (Size: {firstItem?.size}) 
                        {moreCount > 0 && <span className="ml-1 font-medium text-brand-500">+ {moreCount} more item{moreCount > 1 ? 's' : ''}</span>}
                      </p>
                    </div>
                  </div>

                  {/* Price Block */}
                  <div className="flex shrink-0 w-full sm:w-auto flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t border-brand-100 pt-4 sm:border-t-0 sm:border-l sm:pl-6 sm:pt-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-500">Total Amount</p>
                    <p className="font-display text-xl font-bold text-brand-900 sm:mt-1">{formatCurrency(booking.totalPrice)}</p>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default DashboardPage;
