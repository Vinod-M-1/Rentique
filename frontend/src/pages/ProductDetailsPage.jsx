import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import api from "../api/client";
import { formatCurrency, dayDiff, resolveImage } from "../utils/format";
import { useAuth } from "../hooks/useAuth";
import { loadRazorpayScript } from "../utils/razorpay";
import { HiCheck, HiX, HiCalendar, HiShoppingBag, HiShieldCheck } from "react-icons/hi";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cloth, setCloth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState(null);
  const [booking, setBooking] = useState({ size: "M", quantity: 1, startDate: "", endDate: "" });

  useEffect(() => {
    const fetchCloth = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/clothes/${id}`);
        setCloth(data.cloth);
        setBooking((prev) => ({ ...prev, size: data.cloth.sizes?.[0]?.size || "M" }));
      } finally {
        setLoading(false);
      }
    };
    fetchCloth();
  }, [id]);

  const days = useMemo(() => {
    if (!booking.startDate || !booking.endDate) return 0;
    return dayDiff(booking.startDate, booking.endDate);
  }, [booking.startDate, booking.endDate]);

  const totalEstimate = useMemo(() => {
    if (!cloth) return 0;
    if (!days) return cloth.pricePerDay;
    return days * cloth.pricePerDay * booking.quantity;
  }, [days, cloth, booking.quantity]);

  const checkAvailability = async () => {
    if (!booking.startDate || !booking.endDate || !booking.size) {
      toast.error("Select dates and size first");
      return;
    }
    try {
      const { data } = await api.get("/cart/check-availability", {
        params: { clothId: id, size: booking.size, startDate: booking.startDate, endDate: booking.endDate, quantity: booking.quantity },
      });
      setAvailability(data.available);
      if (data.available) toast.success("Available for selected dates!");
      else toast.error("Not available in selected date range");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to check availability");
    }
  };

  const [bookingLoading, setBookingLoading] = useState(false);

  const bookNow = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!booking.startDate || !booking.endDate) {
      toast.error("Please select rental dates");
      return;
    }

    try {
      setBookingLoading(true);

      // 1. Load Razorpay script
      const res = await loadRazorpayScript();
      if (!res) {
        toast.error("Razorpay SDK failed to load. Are you online?");
        setBookingLoading(false);
        return;
      }

      // 2. Create Order on Backend
      const payload = {
        clothId: id,
        size: booking.size,
        quantity: Number(booking.quantity),
        startDate: booking.startDate,
        endDate: booking.endDate,
        paymentMethod: "razorpay", // Force Razorpay
      };
      
      const { data } = await api.post("/bookings", payload);

      if (!data.success) {
        toast.error(data.message);
        setBookingLoading(false);
        return;
      }

      // 3. Initialize Razorpay options
      const options = {
        key: data.razorpayKey,
        amount: data.booking.totalPrice * 100, // Amount in paise
        currency: "INR",
        name: "Rentique",
        description: `Rental: ${cloth.title}`,
        order_id: data.booking.razorpayOrderId,
        handler: async function (response) {
          try {
            // 4. Verify Payment on Backend
            const verifyRes = await api.post("/bookings/verify-payment", {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              bookingId: data.booking.id,
            });

            if (verifyRes.data.success) {
              toast.success("Payment successful! Booking confirmed.");
              navigate("/dashboard");
            } else {
              toast.error("Payment verification failed.");
            }
          } catch (err) {
            toast.error("Error verifying payment");
          }
        },
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        theme: {
          color: "#A67C52", // Brand Accent Color
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Could not complete booking");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="glass-card h-[560px] animate-pulse bg-brand-50" />
          <div className="glass-card p-8 animate-pulse bg-white">
            <div className="h-6 w-1/3 rounded-lg bg-brand-100" />
            <div className="mt-4 h-10 w-2/3 rounded-lg bg-brand-50" />
            <div className="mt-6 h-4 w-full rounded-lg bg-brand-100" />
            <div className="mt-3 h-4 w-4/5 rounded-lg bg-brand-100" />
          </div>
        </div>
      </section>
    );
  }

  if (!cloth) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 text-center">
        <div className="glass-card p-16 bg-white">
          <h2 className="text-2xl font-bold text-brand-900">Product not found</h2>
          <p className="mt-2 text-brand-700">This item may have been removed or doesn't exist.</p>
        </div>
      </section>
    );
  }

  const genderBadge = {
    men: "badge-men",
    women: "badge-women",
    unisex: "badge-unisex",
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* ─── IMAGE ─── */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-2xl shadow-sm border border-brand-200"
        >
          <img
            src={resolveImage(cloth.imageUrl)}
            alt={cloth.title}
            className="h-[560px] w-full object-cover rounded-2xl"
          />
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="badge-purple capitalize">{cloth.category}</span>
            {cloth.gender && (
              <span className={genderBadge[cloth.gender] || "badge-unisex"}>
                {cloth.gender}
              </span>
            )}
          </div>
        </motion.div>

        {/* ─── DETAILS / BOOKING CARD ─── */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass-card p-8 h-fit bg-white"
        >
          {/* Title & Price */}
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-500">{cloth.category}</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-brand-900 lg:text-4xl">{cloth.title}</h1>
          <p className="mt-4 text-sm leading-relaxed text-brand-700">{cloth.description}</p>

          <div className="mt-6 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-brand-900">{formatCurrency(cloth.pricePerDay)}</span>
            <span className="text-sm text-brand-700">/day</span>
          </div>

          {/* Divider */}
          <div className="my-6 h-px bg-brand-200" />

          {/* Size Selector (Chips) */}
          <div>
            <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-brand-700">Select Size</label>
            <div className="flex flex-wrap gap-2">
              {cloth.sizes.map((item) => (
                <button
                  key={item.size}
                  type="button"
                  onClick={() => setBooking((p) => ({ ...p, size: item.size }))}
                  disabled={item.stock === 0}
                  className={`relative rounded-xl border px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
                    booking.size === item.size
                      ? "border-brand-500 bg-brand-500 text-white shadow-md"
                      : item.stock === 0
                        ? "border-brand-200 bg-brand-50 text-brand-300 cursor-not-allowed"
                        : "border-brand-200 bg-white text-brand-900 hover:border-brand-400 hover:bg-brand-50"
                  }`}
                >
                  {item.size}
                  {item.stock === 0 && (
                    <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-500" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="my-6 h-px bg-brand-200" />

          {/* Booking Panel (Airbnb-style) */}
          <div className="rounded-xl border border-brand-200 overflow-hidden bg-brand-50">
            {/* Date Row */}
            <div className="grid grid-cols-2 divide-x divide-brand-200">
              <div className="p-4">
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-700">Start Date</label>
                <div className="relative">
                  <HiCalendar className="absolute left-0 top-1/2 -translate-y-1/2 text-brand-500" size={16} />
                  <input
                    type="date"
                    className="w-full border-0 bg-transparent pl-6 text-sm text-brand-900 outline-none [color-scheme:light]"
                    value={booking.startDate}
                    onChange={(e) => setBooking((p) => ({ ...p, startDate: e.target.value }))}
                  />
                </div>
              </div>
              <div className="p-4">
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-700">End Date</label>
                <div className="relative">
                  <HiCalendar className="absolute left-0 top-1/2 -translate-y-1/2 text-brand-500" size={16} />
                  <input
                    type="date"
                    className="w-full border-0 bg-transparent pl-6 text-sm text-brand-900 outline-none [color-scheme:light]"
                    value={booking.endDate}
                    onChange={(e) => setBooking((p) => ({ ...p, endDate: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* Quantity Row */}
            <div className="border-t border-brand-200 p-4">
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-700">Quantity</label>
              <input
                type="number"
                min="1"
                className="w-full border-0 bg-transparent text-sm text-brand-900 outline-none"
                value={booking.quantity}
                onChange={(e) => setBooking((p) => ({ ...p, quantity: Number(e.target.value) }))}
              />
            </div>
          </div>

          {/* Price Breakdown */}
          {days > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 space-y-2 rounded-xl bg-white border border-brand-200 p-4 text-sm"
            >
              <div className="flex justify-between text-brand-700">
                <span>{formatCurrency(cloth.pricePerDay)} × {days} day{days > 1 ? "s" : ""}</span>
                <span className="text-brand-900 font-medium">{formatCurrency(cloth.pricePerDay * days)}</span>
              </div>
              {booking.quantity > 1 && (
                <div className="flex justify-between text-brand-700">
                  <span>× {booking.quantity} items</span>
                  <span className="text-brand-900 font-medium">{formatCurrency(totalEstimate)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-brand-200 pt-2 font-semibold">
                <span className="text-brand-900">Total</span>
                <span className="text-brand-900 text-lg">{formatCurrency(totalEstimate)}</span>
              </div>
            </motion.div>
          )}

          {/* Availability Status */}
          {availability !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-sm font-medium border ${
                availability
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {availability ? <HiCheck size={18} /> : <HiX size={18} />}
              {availability ? "Available for selected dates" : "Unavailable for selected dates"}
            </motion.div>
          )}

          {/* Payment Note */}
          <div className="mt-4 rounded-xl bg-brand-50 border border-brand-200 p-3 text-xs text-brand-700">
            <HiShieldCheck className="inline mr-2 text-brand-500" size={16} />
            Secure payment powered by Razorpay
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              className="btn-outline w-full justify-center bg-white"
              onClick={checkAvailability}
            >
              Check Availability
            </button>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                className="btn-outline flex-1 justify-center bg-brand-50 border-brand-200 text-brand-900 hover:bg-brand-100"
                onClick={async () => {
                  if (!user) return navigate("/login");
                  if (!booking.startDate || !booking.endDate) return toast.error("Select dates first");
                  try {
                    setBookingLoading(true);
                    const { data } = await api.post("/cart/add", {
                      clothId: id,
                      size: booking.size,
                      startDate: booking.startDate,
                      endDate: booking.endDate,
                      quantity: booking.quantity
                    });
                    if (data.success) {
                      toast.success("Added to your booking cart!");
                      navigate("/booking");
                    }
                  } catch (err) {
                    toast.error(err.response?.data?.message || "Failed to add to cart");
                  } finally {
                    setBookingLoading(false);
                  }
                }}
                disabled={bookingLoading}
              >
                Add to Booking Cart
              </button>
              <button
                type="button"
                className="btn-primary flex-1 justify-center group"
                onClick={bookNow}
                disabled={bookingLoading}
              >
                {bookingLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Processing...
                  </span>
                ) : (
                  <>
                    <HiShoppingBag className="mr-2" size={18} />
                    Book & Pay Now
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default ProductDetailsPage;
