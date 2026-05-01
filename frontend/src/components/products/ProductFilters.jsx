import { HiX } from "react-icons/hi";

const categories = ["all", "wedding", "party", "casual", "formal", "traditional"];
const sizes = ["all", "XS", "S", "M", "L", "XL", "XXL"];
const genders = ["all", "men", "women", "unisex"];

function ProductFilters({ filters, setFilters }) {
  const resetFilters = () =>
    setFilters({ category: "all", size: "all", gender: "all", priceMin: "", priceMax: "" });

  const hasActiveFilters =
    filters.category !== "all" ||
    filters.size !== "all" ||
    filters.gender !== "all" ||
    filters.priceMin ||
    filters.priceMax;

  return (
    <div className="glass-card mb-8 p-5 bg-white">
      <div className="grid gap-4 md:grid-cols-6">
        {/* Category */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-700">
            Category
          </label>
          <select
            className="input-apple"
            value={filters.category}
            onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
          >
            {categories.map((category) => (
              <option key={category} value={category} className="bg-white text-brand-900">
                {category === "all" ? "All Categories" : category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Gender */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-700">
            Gender
          </label>
          <select
            className="input-apple"
            value={filters.gender}
            onChange={(e) => setFilters((prev) => ({ ...prev, gender: e.target.value }))}
          >
            {genders.map((g) => (
              <option key={g} value={g} className="bg-white text-brand-900">
                {g === "all" ? "All Genders" : g.charAt(0).toUpperCase() + g.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Size */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-700">
            Size
          </label>
          <select
            className="input-apple"
            value={filters.size}
            onChange={(e) => setFilters((prev) => ({ ...prev, size: e.target.value }))}
          >
            {sizes.map((size) => (
              <option key={size} value={size} className="bg-white text-brand-900">
                {size === "all" ? "All Sizes" : size}
              </option>
            ))}
          </select>
        </div>

        {/* Min Price */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-700">
            Min Price
          </label>
          <input
            type="number"
            min="0"
            className="input-apple"
            placeholder="₹0"
            value={filters.priceMin}
            onChange={(e) => setFilters((prev) => ({ ...prev, priceMin: e.target.value }))}
          />
        </div>

        {/* Max Price */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-700">
            Max Price
          </label>
          <input
            type="number"
            min="0"
            className="input-apple"
            placeholder="₹10,000"
            value={filters.priceMax}
            onChange={(e) => setFilters((prev) => ({ ...prev, priceMax: e.target.value }))}
          />
        </div>

        {/* Reset */}
        <div className="flex items-end">
          <button
            type="button"
            className={`w-full rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-300 ${
              hasActiveFilters
                ? "border-brand-300 bg-brand-50 text-brand-900 hover:bg-brand-100"
                : "border-brand-200 bg-white text-brand-700 cursor-not-allowed"
            }`}
            onClick={resetFilters}
            disabled={!hasActiveFilters}
          >
            <span className="flex items-center justify-center gap-2">
              <HiX size={14} />
              Reset
            </span>
          </button>
        </div>
      </div>

      {/* Active Filter Pills */}
      {hasActiveFilters && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-brand-200 pt-4">
          {filters.category !== "all" && (
            <span className="badge-purple">
              {filters.category}
              <button type="button" onClick={() => setFilters((p) => ({ ...p, category: "all" }))} className="ml-2 hover:text-brand-900">
                <HiX size={12} />
              </button>
            </span>
          )}
          {filters.gender !== "all" && (
            <span className="badge-blue">
              {filters.gender}
              <button type="button" onClick={() => setFilters((p) => ({ ...p, gender: "all" }))} className="ml-2 hover:text-brand-900">
                <HiX size={12} />
              </button>
            </span>
          )}
          {filters.size !== "all" && (
            <span className="badge-purple">
              Size: {filters.size}
              <button type="button" onClick={() => setFilters((p) => ({ ...p, size: "all" }))} className="ml-2 hover:text-brand-900">
                <HiX size={12} />
              </button>
            </span>
          )}
          {(filters.priceMin || filters.priceMax) && (
            <span className="badge-blue">
              ₹{filters.priceMin || "0"} – ₹{filters.priceMax || "∞"}
              <button type="button" onClick={() => setFilters((p) => ({ ...p, priceMin: "", priceMax: "" }))} className="ml-2 hover:text-brand-900">
                <HiX size={12} />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default ProductFilters;
