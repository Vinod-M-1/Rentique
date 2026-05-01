import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import api from "../api/client";
import EmptyState from "../components/common/EmptyState";
import { dayDiff, formatCurrency, formatDate, resolveImage } from "../utils/format";
import { loadRazorpayScript } from "../utils/razorpay";
import { useAuth } from "../hooks/useAuth";
import { HiTrash, HiCreditCard, HiShieldCheck } from "react-icons/hi";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function BookingPage() {
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [address, setAddress] = useState({ street: "", city: "", state: "", zipCode: "", country: "India" });
  const { user } = useAuth();

  const fetchCart = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/cart");
      setCart(data.cart || { items: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const total = useMemo(
    () =>
      (cart.items || []).reduce(
        (sum, item) => sum + item.quantity * item.clothId.pricePerDay * dayDiff(item.startDate, item.endDate),
        0
      ),
    [cart]
  );

  const checkout = async () => {
    if (!cart.items?.length) return;
    
    // Validate address fields
    if (!address.street || !address.city || !address.state || !address.zipCode) {
      toast.error("Please fill in all delivery address fields");
      return;
    }

    try {
      setCheckingOut(true);

      // 1. Load Razorpay script
      const res = await loadRazorpayScript();
      if (!res) {
        toast.error("Razorpay SDK failed to load. Are you online?");
        setCheckingOut(false);
        return;
      }

      // 2. Create Order on Backend
      const { data } = await api.post("/bookings/checkout", {
        deliveryAddress: address,
        paymentMethod: "razorpay", // Force Razorpay
      });

      if (!data.success) {
        toast.error(data.message);
        setCheckingOut(false);
        return;
      }

      // 3. Initialize Razorpay options
      const options = {
        key: data.razorpayKey,
        amount: data.booking.totalPrice * 100, // Amount in paise
        currency: "INR",
        name: "Rentique",
        description: "Premium Fashion Rental",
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
              await fetchCart(); // Clear cart in UI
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
      toast.error(error.response?.data?.message || "Checkout failed");
    } finally {
      setCheckingOut(false);
    }
  };

  const removeItem = async (itemId) => {
    try {
      await api.delete(`/cart/${itemId}`);
      toast.success("Item removed from cart");
      fetchCart();
    } catch (error) {
      toast.error("Failed to remove item");
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-card animate-pulse p-12 text-center bg-white border border-brand-200">
          <div className="mx-auto h-6 w-48 rounded-lg bg-brand-100" />
          <div className="mx-auto mt-4 h-4 w-72 rounded-lg bg-brand-50" />
        </div>
      </section>
    );
  }

  if (!cart.items?.length) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          title="Your booking cart is empty"
          subtitle="Add outfits from product details to continue."
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Checkout</p>
        <h1 className="section-heading mt-2">Your <span className="text-brand-500 font-bold">Booking</span></h1>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* ─── Cart Items ─── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="space-y-4 lg:col-span-2"
        >
          {cart.items.map((item) => {
            const itemDays = dayDiff(item.startDate, item.endDate);
            const itemTotal = item.clothId.pricePerDay * item.quantity * itemDays;
            return (
              <motion.article
                key={item._id}
                variants={fadeUp}
                className="glass-card-hover flex gap-4 p-4 bg-white border border-brand-200 shadow-sm relative group pr-12"
              >
                <img
                  src={resolveImage(item.clothId.imageUrl)}
                  alt={item.clothId.title}
                  className="h-28 w-24 flex-shrink-0 rounded-xl object-cover border border-brand-100 bg-brand-50"
                  onError={e => { e.target.src = "https://via.placeholder.com/100"; }}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-brand-900 truncate">{item.clothId.title}</h3>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <span className="badge border border-brand-200 bg-brand-50 text-brand-700 text-[10px]">Size {item.size}</span>
                    <span className="badge border border-brand-200 bg-brand-50 text-brand-700 text-[10px]">Qty {item.quantity}</span>
                  </div>
                  <p className="mt-2 text-xs text-brand-700">
                    {formatDate(item.startDate)} — {formatDate(item.endDate)} ({itemDays} day{itemDays > 1 ? "s" : ""})
                  </p>
                </div>
                <div className="text-right flex flex-col justify-between">
                  <p className="text-lg font-bold text-brand-900">{formatCurrency(itemTotal)}</p>
                  <p className="text-xs text-brand-700">{formatCurrency(item.clothId.pricePerDay)}/day</p>
                </div>
                
                {/* Remove Button */}
                <button
                  onClick={() => removeItem(item._id)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-2 text-brand-300 hover:bg-red-50 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="Remove item"
                >
                  <HiTrash size={20} />
                </button>
              </motion.article>
            );
          })}
        </motion.div>

        {/* ─── Checkout Panel ─── */}
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card h-fit space-y-4 p-6 bg-white"
        >
          <h2 className="font-display text-xl font-bold text-brand-900">Order Summary</h2>

          {/* Address */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-brand-700">Delivery Address</label>
            <input className="input-apple" placeholder="Street address" value={address.street} onChange={(e) => setAddress((p) => ({ ...p, street: e.target.value }))} />
            <div className="grid grid-cols-2 gap-3">
              <input className="input-apple" placeholder="City" value={address.city} onChange={(e) => setAddress((p) => ({ ...p, city: e.target.value }))} />
              <input className="input-apple" placeholder="State" value={address.state} onChange={(e) => setAddress((p) => ({ ...p, state: e.target.value }))} />
            </div>
            <input className="input-apple" placeholder="ZIP code" value={address.zipCode} onChange={(e) => setAddress((p) => ({ ...p, zipCode: e.target.value }))} />
          </div>

          <div className="h-px bg-brand-200" />

          {/* Payment Note */}
          <div className="rounded-xl bg-brand-50 border border-brand-200 p-3 text-xs text-brand-700">
            <HiShieldCheck className="inline mr-2 text-brand-500" size={16} />
            Secure payment powered by Razorpay
          </div>

          {/* Total */}
          <div className="flex items-center justify-between border-t border-brand-200 pt-4">
            <span className="text-sm text-brand-700">Total</span>
            <span className="text-2xl font-bold text-brand-900">{formatCurrency(total)}</span>
          </div>

          <button
            className="btn-primary w-full justify-center"
            type="button"
            onClick={checkout}
            disabled={checkingOut}
          >
            {checkingOut ? (
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Processing...
              </span>
            ) : (
              "Pay Now"
            )}
          </button>
        </motion.aside>
      </div>
    </section>
  );
}

export default BookingPage;
