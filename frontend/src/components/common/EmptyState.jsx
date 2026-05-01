import { motion } from "framer-motion";
import { HiOutlineSearch } from "react-icons/hi";

function EmptyState({ title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="glass-card bg-white border border-brand-200 shadow-sm py-20 px-8 text-center"
    >
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-50 border border-brand-100 shadow-sm">
        <HiOutlineSearch size={32} className="text-brand-500" />
      </div>
      <h3 className="mt-6 font-display text-xl font-semibold text-brand-900">{title}</h3>
      <p className="mt-2 text-sm text-brand-700">{subtitle}</p>
    </motion.div>
  );
}

export default EmptyState;
