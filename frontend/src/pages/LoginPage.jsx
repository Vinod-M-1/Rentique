import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import api from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { HiOutlineMail, HiOutlineLockClosed, HiEye, HiEyeOff } from "react-icons/hi";

function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const { data } = await api.post("/auth/login", form);
      login(data);
      toast.success("Welcome back!");
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (error) {
      if (!error.response) {
        toast.error(`Cannot reach backend server (${api.defaults.baseURL})`);
        return;
      }
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16 bg-brand-50">
      {/* Background Effects */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-brand-200 blur-[150px] opacity-60" />
        <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-brand-300 blur-[130px] opacity-40" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 shadow-sm">
              <span className="text-xl font-bold text-white">R</span>
            </div>
            <span className="font-display text-2xl font-bold text-brand-900">Rent<span className="text-brand-500">ique</span></span>
          </Link>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-brand-200 bg-white p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <h1 className="font-display text-2xl font-bold text-brand-900">Welcome back</h1>
          <p className="mt-2 text-sm text-brand-700">Sign in to your account to continue.</p>

          <form className="mt-8 space-y-5" onSubmit={submit}>
            {/* Email */}
            <div className="group relative">
              <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-700 transition group-focus-within:text-brand-500" size={18} />
              <input
                className="input-apple !pl-11"
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
            </div>

            {/* Password */}
            <div className="group relative">
              <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-700 transition group-focus-within:text-brand-500" size={18} />
              <input
                className="input-apple !pl-11 !pr-12"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-700 transition hover:text-brand-900"
              >
                {showPassword ? <HiEyeOff size={18} /> : <HiEye size={18} />}
              </button>
            </div>

            <button
              className="btn-primary w-full justify-center !py-3.5"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-brand-700">
            Don't have an account?{" "}
            <Link className="font-semibold text-brand-500 transition hover:text-brand-600" to="/signup">
              Create one
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default LoginPage;
