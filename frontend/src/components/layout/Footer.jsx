import { Link } from "react-router-dom";
import { HiOutlineMail } from "react-icons/hi";
import { FaInstagram, FaTwitter, FaPinterestP } from "react-icons/fa";

function Footer() {
  return (
    <footer className="relative mt-32 border-t border-brand-200 bg-brand-100">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 shadow-sm">
                <span className="text-lg font-bold text-white">R</span>
              </div>
              <span className="font-display text-xl font-bold text-brand-900">
                Rent<span className="apple-text">ique</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-brand-700">
              Premium designer clothing rentals for every occasion. Look extraordinary without the extraordinary price tag.
            </p>
            <div className="mt-6 flex gap-3">
              {[FaInstagram, FaTwitter, FaPinterestP].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-200 bg-white text-brand-700 transition-all duration-300 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-brand-900">Explore</h4>
            <ul className="space-y-3">
              {[
                ["Browse Collection", "/explore"],
                ["Wedding Wear", "/explore?category=wedding"],
                ["Party Collection", "/explore?category=party"],
                ["Casual Styles", "/explore?category=casual"],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link to={href} className="text-sm text-brand-700 transition hover:text-brand-900">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-brand-900">Company</h4>
            <ul className="space-y-3">
              {["About Us", "Careers", "How It Works", "Sustainability"].map((label) => (
                <li key={label}>
                  <span className="text-sm text-brand-700 transition cursor-default hover:text-brand-900">{label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-brand-900">Stay Updated</h4>
            <p className="text-sm text-brand-700">Get notified about new arrivals and exclusive drops.</p>
            <div className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <HiOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-700" size={18} />
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="w-full rounded-xl border border-brand-200 bg-white py-2.5 pl-10 pr-3 text-sm text-brand-900 placeholder-brand-700 outline-none transition focus:border-brand-400"
                />
              </div>
              <button type="button" className="rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-all">
                Join
              </button>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-brand-200 pt-8 text-xs text-brand-700 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Rentique. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="cursor-default hover:text-brand-900 transition">Privacy Policy</span>
            <span className="cursor-default hover:text-brand-900 transition">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
