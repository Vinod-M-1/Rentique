import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { formatCurrency, resolveImage } from "../../utils/format";
import { HiArrowRight } from "react-icons/hi";

const genderBadgeClass = {
  men: "badge-men",
  women: "badge-women",
  unisex: "badge-unisex",
};

function ProductCard({ cloth }) {
  return (
    <motion.article
      className="glass-card-hover group overflow-hidden bg-white"
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {/* Image */}
      <div className="relative h-72 overflow-hidden">
        <img
          src={resolveImage(cloth.imageUrl)}
          alt={cloth.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <span className="badge-purple capitalize">{cloth.category}</span>
          {cloth.gender && (
            <span className={genderBadgeClass[cloth.gender] || "badge-unisex"}>
              {cloth.gender}
            </span>
          )}
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-brand-900/30 opacity-0 backdrop-blur-[2px] transition-all duration-300 group-hover:opacity-100">
          <Link
            to={`/products/${cloth._id}`}
            className="btn-primary flex items-center gap-2 scale-90 group-hover:scale-100 transition-transform duration-300 bg-brand-500 hover:bg-brand-600 text-white"
          >
            View Details
            <HiArrowRight />
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-base font-semibold text-brand-900 truncate">{cloth.title}</h3>
        <p className="mt-1.5 text-sm text-brand-700 line-clamp-2">{cloth.description}</p>

        <div className="mt-4 flex items-center justify-between border-t border-brand-200 pt-4">
          <div>
            <span className="text-xl font-bold text-brand-900">{formatCurrency(cloth.pricePerDay)}</span>
            <span className="ml-1 text-xs text-brand-700">/day</span>
          </div>
          <Link
            to={`/products/${cloth._id}`}
            className="rounded-lg bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-900 transition-all hover:bg-brand-500 hover:text-white border border-brand-200"
          >
            Rent Now
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export default ProductCard;
