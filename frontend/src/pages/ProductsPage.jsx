import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import api from "../api/client";
import ProductCard from "../components/products/ProductCard";
import ProductFilters from "../components/products/ProductFilters";
import LoaderSkeleton from "../components/common/LoaderSkeleton";
import EmptyState from "../components/common/EmptyState";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.05, ease: "easeOut" },
  }),
};

const stagger = { visible: { transition: { staggerChildren: 0.06 } } };

function ProductsPage() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";

  const [loading, setLoading] = useState(true);
  const [clothes, setClothes] = useState([]);
  const [filters, setFilters] = useState({
    category: initialCategory,
    size: "all",
    gender: "all",
    priceMin: "",
    priceMax: "",
  });

  const query = useMemo(() => {
    const params = {};
    if (filters.category !== "all") params.category = filters.category;
    if (filters.size !== "all") params.size = filters.size;
    if (filters.gender !== "all") params.gender = filters.gender;
    if (filters.priceMin) params.priceMin = filters.priceMin;
    if (filters.priceMax) params.priceMax = filters.priceMax;
    return params;
  }, [filters]);

  useEffect(() => {
    const fetchClothes = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/clothes", { params: query });
        setClothes(data.clothes || []);
      } catch (error) {
        setClothes([]);
        toast.error(error.response?.data?.message || "Failed to fetch clothes");
      } finally {
        setLoading(false);
      }
    };
    fetchClothes();
  }, [query]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Discover</p>
        <h1 className="section-heading mt-2">
          Explore <span className="text-brand-500 font-bold">Collection</span>
        </h1>
        <p className="section-subheading">
          Filter by category, gender, size, and price to find your perfect rental.
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
      >
        <ProductFilters filters={filters} setFilters={setFilters} />
      </motion.div>

      {/* Results */}
      {loading ? (
        <LoaderSkeleton />
      ) : clothes.length === 0 ? (
        <EmptyState
          title="No outfits found"
          subtitle="Try adjusting your filters to discover more styles."
        />
      ) : (
        <>
          <p className="mb-6 text-sm text-brand-700">
            Showing <span className="font-semibold text-brand-900">{clothes.length}</span> results
          </p>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {clothes.map((cloth, i) => (
              <motion.div key={cloth._id} variants={fadeUp} custom={i}>
                <ProductCard cloth={cloth} />
              </motion.div>
            ))}
          </motion.div>
        </>
      )}
    </section>
  );
}

export default ProductsPage;
