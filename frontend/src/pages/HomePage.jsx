import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/client";
import ProductCard from "../components/products/ProductCard";
import { HiArrowRight, HiSparkles } from "react-icons/hi";

/* ─── REAL UNSPLASH IMAGES ─── */
const HERO_BG = "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1920&q=80";

const TICKER_IMAGES = [
  { src: "https://images.unsplash.com/photo-1519741497674-611481863552?w=400&q=80", label: "Wedding Collection" },
  { src: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80", label: "Cocktail Dresses" },
  { src: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&q=80", label: "Ethnic Wear" },
  { src: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80", label: "Casual Elegance" },
  { src: "https://images.unsplash.com/photo-1518622358385-8ea7d0794bf6?w=400&q=80", label: "Party Wear" },
  { src: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&q=80", label: "Designer Suits" },
  { src: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=400&q=80", label: "Bridal Lehenga" },
  { src: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&q=80", label: "Runway Fashion" },
  { src: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&q=80", label: "Statement Outfits" },
  { src: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=400&q=80", label: "Evening Gowns" },
];

const CATEGORIES = [
  {
    name: "Wedding",
    slug: "wedding",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80",
    desc: "Bridal & ceremonial",
  },
  {
    name: "Party",
    slug: "party",
    image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80",
    desc: "Cocktails & clubs",
  },
  {
    name: "Casual",
    slug: "casual",
    image: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80",
    desc: "Everyday premium",
  },
  {
    name: "Formal",
    slug: "formal",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&q=80",
    desc: "Business & events",
  },
  {
    name: "Traditional",
    slug: "traditional",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80",
    desc: "Ethnic & heritage",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: "easeOut" },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get("/clothes", { params: { limit: 8 } });
        setFeatured(data.clothes || []);
      } catch {
        setFeatured([]);
      } finally {
        setLoadingFeatured(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="space-y-0 bg-brand-50">
      {/* ═══════ HERO ═══════ */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={HERO_BG}
            alt="Fashion background"
            className="h-full w-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-50 via-brand-50/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-50 via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="max-w-2xl"
          >
            <motion.div variants={fadeUp} custom={0} className="mb-6 flex items-center gap-2">
              <span className="badge-purple">
                <HiSparkles className="mr-1.5" size={12} />
                Premium Designer Rentals
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="font-display text-5xl font-bold leading-[1.1] tracking-tight text-brand-900 sm:text-6xl lg:text-7xl"
            >
              Wear luxury,
              <br />
              <span className="apple-text text-brand-500">own the moment.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="mt-6 max-w-lg text-lg leading-relaxed text-brand-700"
            >
              Rent stunning designer outfits for weddings, parties, and celebrations.
              Look extraordinary without the extraordinary price tag.
            </motion.p>

            <motion.div variants={fadeUp} custom={3} className="mt-10 flex flex-wrap gap-4">
              <Link to="/explore" className="btn-primary-lg group">
                Browse Collection
                <HiArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/signup" className="btn-outline !py-4 !px-8 !text-base bg-white">
                Start Renting
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div variants={fadeUp} custom={4} className="mt-16 flex gap-10">
              {[
                ["2,500+", "Designer Pieces"],
                ["15K+", "Happy Renters"],
                ["4.9★", "Avg Rating"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="text-2xl font-bold text-brand-900">{value}</p>
                  <p className="mt-1 text-xs text-brand-700 uppercase tracking-wider font-semibold">{label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════ IMAGE TICKER ═══════ */}
      <section className="relative overflow-hidden border-y border-brand-200 bg-brand-100 py-8">
        <div className="ticker-wrapper">
          <div className="ticker-track">
            {[...TICKER_IMAGES, ...TICKER_IMAGES].map((img, i) => (
              <div
                key={i}
                className="group relative mx-2 h-48 w-36 flex-shrink-0 overflow-hidden rounded-2xl sm:h-56 sm:w-44 shadow-sm"
              >
                <img
                  src={img.src}
                  alt={img.label}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <p className="absolute bottom-3 left-3 text-xs font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  {img.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ CATEGORIES ═══════ */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={stagger}
          className="text-center"
        >
          <motion.p variants={fadeUp} className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">
            Categories
          </motion.p>
          <motion.h2 variants={fadeUp} className="section-heading mt-3">
            Find Your <span className="apple-text text-brand-500">Style</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="section-subheading mx-auto">
            From grand weddings to casual brunches — we have the perfect outfit for every occasion.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={stagger}
          className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          {CATEGORIES.map((cat, i) => (
            <motion.div key={cat.slug} variants={fadeUp} custom={i}>
              <Link
                to={`/explore?category=${cat.slug}`}
                className="group relative block h-72 overflow-hidden rounded-2xl sm:h-80 shadow-md"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute inset-0 border border-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="text-lg font-bold text-white">{cat.name}</h3>
                  <p className="mt-1 text-xs text-brand-100">{cat.desc}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ═══════ FEATURED PRODUCTS ═══════ */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={stagger}
            className="flex flex-col items-center justify-between gap-4 sm:flex-row"
          >
            <div>
              <motion.p variants={fadeUp} className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">
                Trending Now
              </motion.p>
              <motion.h2 variants={fadeUp} className="section-heading mt-3">
                Featured <span className="apple-text text-brand-500">Collection</span>
              </motion.h2>
            </div>
            <motion.div variants={fadeUp}>
              <Link to="/explore" className="btn-outline group bg-brand-50">
                View All
                <HiArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </motion.div>

          {loadingFeatured ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="glass-card animate-pulse p-4">
                  <div className="h-64 rounded-xl bg-brand-100" />
                  <div className="mt-4 h-4 w-3/4 rounded bg-brand-200" />
                  <div className="mt-2 h-3 w-full rounded bg-brand-100" />
                  <div className="mt-4 h-10 rounded-xl bg-brand-200" />
                </div>
              ))}
            </div>
          ) : featured.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={stagger}
              className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {featured.slice(0, 8).map((cloth, i) => (
                <motion.div key={cloth._id} variants={fadeUp} custom={i}>
                  <ProductCard cloth={cloth} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="mt-12 glass-card p-16 text-center">
              <p className="text-brand-700">No products available yet. Add some from the admin panel!</p>
            </div>
          )}
        </div>
      </section>

      {/* ═══════ CTA SECTION ═══════ */}
      <section className="bg-white px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="relative overflow-hidden rounded-3xl"
          >
            <div className="absolute inset-0 bg-brand-100" />
            <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-brand-200 blur-[80px]" />
            <div className="absolute bottom-0 left-0 h-48 w-48 rounded-full bg-brand-300 blur-[80px] opacity-50" />

            <div className="relative px-8 py-16 text-center sm:px-16 sm:py-24 border border-brand-200 rounded-3xl">
              <h2 className="font-display text-3xl font-bold text-brand-900 sm:text-4xl">
                Ready to redefine your <span className="apple-text text-brand-500">wardrobe</span>?
              </h2>
              <p className="mx-auto mt-4 max-w-md text-brand-700">
                Join thousands of fashion enthusiasts who rent premium designer outfits for every occasion.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link to="/explore" className="btn-primary-lg">Start Browsing</Link>
                <Link to="/signup" className="btn-outline bg-white">Create Free Account</Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
