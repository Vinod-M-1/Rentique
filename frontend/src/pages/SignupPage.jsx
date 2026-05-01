import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import api from "../api/client";
import { useAuth } from "../hooks/useAuth";
import {
  HiOutlineMail,
  HiOutlineLockClosed,
  HiOutlineUser,
  HiOutlinePhone,
  HiEye,
  HiEyeOff,
} from "react-icons/hi";

function SignupPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const passwordStrength = (pw) => {
    if (!pw) return { level: 0, label: "", color: "" };
    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (score <= 1) return { level: 1, label: "Weak", color: "bg-red-500" };
    if (score <= 3) return { level: 2, label: "Medium", color: "bg-yellow-500" };
    return { level: 3, label: "Strong", color: "bg-emerald-500" };
  };

  const strength = passwordStrength(form.password);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
        confirmPassword: form.confirmPassword,
        phone: form.phone,
      });
      login(data);
      toast.success("Account created!");
      navigate("/dashboard");
    } catch (error) {
      if (!error.response) {
        toast.error(`Cannot reach backend server (${api.defaults.baseURL})`);
        return;
      }
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Signup failed";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16 bg-brand-50">
      {/* Background Effects */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/3 right-1/4 h-96 w-96 rounded-full bg-brand-200 blur-[150px] opacity-60" />
        <div className="absolute bottom-1/3 left-1/4 h-80 w-80 rounded-full bg-brand-300 blur-[130px] opacity-40" />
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
            <span className="font-display text-2xl font-bold text-brand-900">
              Rent<span className="text-brand-500">ique</span>
            </span>
          </Link>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-brand-200 bg-white p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <h1 className="font-display text-2xl font-bold text-brand-900">Create account</h1>
          <p className="mt-2 text-sm text-brand-700">
            Join Rentique and start renting premium fashion.
          </p>

          <form className="mt-8 space-y-5" onSubmit={submit}>
            {/* Name */}
            <div className="group relative">
              <HiOutlineUser
                className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-700 transition group-focus-within:text-brand-500"
                size={18}
              />
              <input
                className="input-apple !pl-11"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>

            {/* Email */}
            <div className="group relative">
              <HiOutlineMail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-700 transition group-focus-within:text-brand-500"
                size={18}
              />
              <input
                className="input-apple !pl-11"
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
            </div>

            {/* Phone */}
            <div className="group relative">
              <HiOutlinePhone
                className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-700 transition group-focus-within:text-brand-500"
                size={18}
              />
              <input
                className="input-apple !pl-11"
                type="tel"
                placeholder="Mobile number (optional)"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                maxLength={15}
              />
            </div>

            {/* Password */}
            <div>
              <div className="group relative">
                <HiOutlineLockClosed
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-700 transition group-focus-within:text-brand-500"
                  size={18}
                />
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
              {/* Strength Indicator */}
              {form.password && (
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="flex flex-1 gap-1">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          i <= strength.level ? strength.color : "bg-brand-100"
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      strength.level === 1
                        ? "text-red-500"
                        : strength.level === 2
                        ? "text-yellow-600"
                        : "text-emerald-600"
                    }`}
                  >
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="group relative">
              <HiOutlineLockClosed
                className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-700 transition group-focus-within:text-brand-500"
                size={18}
              />
              <input
                className={`input-apple !pl-11 ${
                  form.confirmPassword && form.password !== form.confirmPassword
                    ? "!border-red-500 !ring-red-500/20"
                    : ""
                }`}
                type="password"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm((p) => ({ ...p, confirmPassword: e.target.value }))
                }
                required
              />
            </div>
            {form.confirmPassword && form.password !== form.confirmPassword && (
              <p className="!mt-1 text-xs text-red-500">Passwords do not match</p>
            )}

            <button
              className="btn-primary w-full justify-center !py-3.5"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Creating account...
                </span>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-brand-700">
            Already have an account?{" "}
            <Link
              className="font-semibold text-brand-500 transition hover:text-brand-600"
              to="/login"
            >
              Sign in
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default SignupPage;
