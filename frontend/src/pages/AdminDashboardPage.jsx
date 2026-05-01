import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import api from "../api/client";
import { formatCurrency, formatDate, resolveImage } from "../utils/format";
import {
  HiPlus, HiTrash, HiPencil, HiCheckCircle, HiX, HiUsers,
  HiShoppingBag, HiCurrencyRupee, HiCollection, HiSearch,
  HiChartBar, HiRefresh, HiBan, HiCheck,
} from "react-icons/hi";

const TABS = ["Overview", "Inventory", "Bookings", "Users"];

const STATUS_COLORS = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  returned: "bg-blue-50 text-blue-700 border-blue-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

const BLANK = {
  title: "", description: "", category: "wedding", gender: "unisex",
  pricePerDay: "", imageUrl: "", brand: "", color: "", material: "",
  sizesJson: '[{"size":"S","stock":3},{"size":"M","stock":5},{"size":"L","stock":4}]',
};

export default function AdminDashboardPage() {
  const [tab, setTab] = useState("Overview");
  const [stats, setStats] = useState(null);
  const [clothes, setClothes] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(BLANK);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clothSearch, setClothSearch] = useState("");
  const [bookingFilter, setBookingFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, cRes, bRes, uRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/clothes?limit=100"),
        api.get("/bookings/admin/all"),
        api.get("/users?limit=100"),
      ]);
      setStats(sRes.data.stats);
      setClothes(cRes.data.clothes || []);
      setBookings(bRes.data.bookings || []);
      setUsers(uRes.data.users || []);
    } catch { toast.error("Failed to load admin data"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ─── Cloth CRUD ───
  const openCreate = () => { setForm(BLANK); setEditId(null); setShowForm(true); };
  const openEdit = (c) => {
    setForm({ title: c.title, description: c.description, category: c.category, gender: c.gender, pricePerDay: c.pricePerDay, imageUrl: c.imageUrl, brand: c.brand || "", color: c.color || "", material: c.material || "", sizesJson: JSON.stringify(c.sizes) });
    setEditId(c._id); setShowForm(true);
  };
  const saveCloth = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      let sizes;
      try { sizes = JSON.parse(form.sizesJson); } catch { toast.error("Invalid sizes JSON"); return; }
      const payload = { ...form, pricePerDay: Number(form.pricePerDay), sizes };
      if (editId) { await api.put(`/clothes/${editId}`, payload); toast.success("Item updated"); }
      else { await api.post("/clothes", payload); toast.success("Item created"); }
      setShowForm(false); setEditId(null); setForm(BLANK); load();
    } catch (err) { toast.error(err.response?.data?.message || "Save failed"); }
    finally { setSaving(false); }
  };
  const deleteCloth = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try { await api.delete(`/clothes/${id}`); toast.success("Deleted"); load(); }
    catch { toast.error("Delete failed"); }
  };

  // ─── Booking actions ───
  const updateStatus = async (id, status) => {
    try { await api.put(`/bookings/${id}/status`, { status }); toast.success(`Booking ${status}`); load(); }
    catch { toast.error("Update failed"); }
  };

  // ─── User actions ───
  const toggleUser = async (id) => {
    try { const r = await api.put(`/users/${id}/toggle`); toast.success(r.data.message); load(); }
    catch { toast.error("Failed"); }
  };

  // ─── Filtered lists ───
  const filteredClothes = clothes.filter(c =>
    c.title.toLowerCase().includes(clothSearch.toLowerCase()) ||
    c.category.toLowerCase().includes(clothSearch.toLowerCase())
  );
  const filteredBookings = bookings.filter(b => bookingFilter === "all" || b.status === bookingFilter);
  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  const statCards = [
    { label: "Total Users", value: stats?.totalUsers ?? "–", icon: HiUsers, bg: "bg-blue-50", color: "text-blue-500" },
    { label: "Total Bookings", value: stats?.totalBookings ?? "–", icon: HiShoppingBag, bg: "bg-purple-50", color: "text-purple-500" },
    { label: "Revenue", value: formatCurrency(stats?.totalRevenue ?? 0), icon: HiCurrencyRupee, bg: "bg-emerald-50", color: "text-emerald-500" },
    { label: "Active Clothes", value: stats?.totalClothes ?? "–", icon: HiCollection, bg: "bg-amber-50", color: "text-amber-500" },
  ];

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Management</p>
          <h1 className="section-heading mt-1">Admin <span className="text-brand-500 font-bold">Dashboard</span></h1>
        </div>
        <button onClick={load} className="flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-2 text-sm text-brand-700 transition hover:bg-brand-50 shadow-sm">
          <HiRefresh size={16} /> Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-2xl border border-brand-200 bg-brand-50 p-1">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${tab === t ? "bg-white text-brand-900 shadow-sm border border-brand-200" : "text-brand-700 hover:text-brand-900"}`}>
            {t}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex h-48 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      )}

      {!loading && (
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>

            {/* ─── OVERVIEW ─── */}
            {tab === "Overview" && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {statCards.map(({ label, value, icon: Icon, bg, color }) => (
                    <div key={label} className="glass-card bg-white p-5 border border-brand-200 shadow-sm">
                      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${bg}`}>
                        <Icon size={20} className={color} />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-500">{label}</p>
                      <p className="mt-1 text-2xl font-bold text-brand-900">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="glass-card bg-white p-6 border border-brand-200 shadow-sm">
                  <h2 className="mb-4 font-display text-lg font-bold text-brand-900">Recent Bookings</h2>
                  {bookings.slice(0, 5).map(b => (
                    <div key={b._id} className="flex items-center justify-between border-t border-brand-200 py-3">
                      <div>
                        <p className="text-sm font-semibold text-brand-900">#{b._id.slice(-6).toUpperCase()} · {b.userId?.name || "User"}</p>
                        <p className="text-xs text-brand-700">{formatDate(b.createdAt)} · {b.items?.length} item(s)</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`badge border ${STATUS_COLORS[b.status] || "bg-brand-50 text-brand-700"}`}>{b.status}</span>
                        <span className="font-bold text-brand-900">{formatCurrency(b.totalPrice)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ─── INVENTORY ─── */}
            {tab === "Inventory" && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-500" size={16} />
                    <input className="input-apple !pl-9" placeholder="Search by title or category…" value={clothSearch} onChange={e => setClothSearch(e.target.value)} />
                  </div>
                  <button onClick={openCreate} className="btn-primary flex items-center gap-2 !px-5 !py-3">
                    <HiPlus size={18} /> Add Item
                  </button>
                </div>

                {/* Form Modal */}
                <AnimatePresence>
                  {showForm && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                      className="glass-card bg-white border border-brand-200 shadow-sm space-y-4 p-6">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold text-brand-900">{editId ? "Edit Item" : "Add New Item"}</h2>
                        <button onClick={() => setShowForm(false)} className="text-brand-500 hover:text-brand-900"><HiX size={20} /></button>
                      </div>
                      <form onSubmit={saveCloth} className="space-y-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input className="input-apple" placeholder="Title *" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
                          <input className="input-apple" placeholder="Image URL *" value={form.imageUrl} onChange={e => setForm(p => ({ ...p, imageUrl: e.target.value }))} required />
                        </div>
                        <textarea className="input-apple min-h-[70px] resize-none" placeholder="Description *" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} required />
                        <div className="grid gap-3 sm:grid-cols-4">
                          <div>
                            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-700">Category</label>
                            <select className="input-apple" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                              {["wedding","party","casual","formal","traditional"].map(c => <option key={c} value={c} className="bg-white text-brand-900">{c}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-700">Gender</label>
                            <select className="input-apple" value={form.gender} onChange={e => setForm(p => ({ ...p, gender: e.target.value }))}>
                              {["men","women","unisex"].map(g => <option key={g} value={g} className="bg-white text-brand-900">{g}</option>)}
                            </select>
                          </div>
                          <input className="input-apple" type="number" placeholder="Price/day ₹" value={form.pricePerDay} onChange={e => setForm(p => ({ ...p, pricePerDay: e.target.value }))} required />
                          <input className="input-apple" placeholder="Brand" value={form.brand} onChange={e => setForm(p => ({ ...p, brand: e.target.value }))} />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input className="input-apple" placeholder="Color" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} />
                          <input className="input-apple" placeholder="Material" value={form.material} onChange={e => setForm(p => ({ ...p, material: e.target.value }))} />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-700">Sizes JSON *</label>
                          <textarea className="input-apple min-h-[60px] resize-none font-mono text-xs" value={form.sizesJson} onChange={e => setForm(p => ({ ...p, sizesJson: e.target.value }))} required />
                        </div>
                        <div className="flex gap-3">
                          <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                            {saving ? "Saving…" : editId ? "Update Item" : "Create Item"}
                          </button>
                          <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-brand-200 bg-white px-6 text-brand-700 hover:bg-brand-50">Cancel</button>
                        </div>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="glass-card bg-white border border-brand-200 overflow-hidden p-0 shadow-sm">
                  <div className="max-h-[600px] overflow-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-brand-50 text-left border-b border-brand-200">
                        <tr>
                          {["Item", "Category", "Gender", "Price/Day", "Sizes", "Actions"].map(h => (
                            <th key={h} className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-brand-700">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredClothes.map((c, i) => (
                          <tr key={c._id} className={`border-t border-brand-100 transition hover:bg-brand-50 ${i % 2 === 0 ? "bg-white" : "bg-brand-50/50"}`}>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <img src={resolveImage(c.imageUrl)} alt={c.title} className="h-10 w-10 rounded-lg object-cover border border-brand-200" onError={e => { e.target.src = "https://via.placeholder.com/40"; }} />
                                <span className="max-w-[180px] truncate font-medium text-brand-900">{c.title}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 capitalize text-brand-700">{c.category}</td>
                            <td className="px-4 py-3 capitalize text-brand-700">{c.gender}</td>
                            <td className="px-4 py-3 font-semibold text-brand-900">{formatCurrency(c.pricePerDay)}</td>
                            <td className="px-4 py-3 text-brand-700">{c.sizes?.map(s => s.size).join(", ")}</td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2">
                                <button onClick={() => openEdit(c)} className="rounded-lg border border-brand-200 bg-brand-50 p-1.5 text-brand-700 hover:bg-brand-100 transition">
                                  <HiPencil size={15} />
                                </button>
                                <button onClick={() => deleteCloth(c._id)} className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-500 hover:bg-red-100 transition">
                                  <HiTrash size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {filteredClothes.length === 0 && <p className="py-10 text-center text-sm text-brand-500">No items found.</p>}
                  </div>
                </div>
                <p className="text-xs text-brand-500">{filteredClothes.length} item(s) shown</p>
              </div>
            )}

            {/* ─── BOOKINGS ─── */}
            {tab === "Bookings" && (
              <div className="space-y-4">
                {/* Status filter pills */}
                <div className="flex flex-wrap gap-2">
                  {["all", "pending", "confirmed", "returned", "cancelled"].map(s => (
                    <button key={s} onClick={() => setBookingFilter(s)}
                      className={`rounded-full border px-4 py-1.5 text-xs font-semibold capitalize transition ${bookingFilter === s ? "border-brand-500 bg-brand-500 text-white" : "border-brand-200 bg-white text-brand-700 hover:bg-brand-50"}`}>
                      {s === "all" ? `All (${bookings.length})` : s}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {filteredBookings.length === 0 && <div className="glass-card bg-white border border-brand-200 py-12 text-center text-sm text-brand-500">No bookings found.</div>}
                  {filteredBookings.map(b => (
                    <div key={b._id} className="glass-card-hover bg-white border border-brand-200 p-5 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="font-bold text-brand-900">#{b._id.slice(-8).toUpperCase()}</p>
                          <p className="text-sm text-brand-700">👤 {b.userId?.name || "Unknown"} · {b.userId?.email || ""}</p>
                          <p className="text-xs text-brand-500">{formatDate(b.createdAt)} · {b.items?.length} item(s)</p>
                          <div className="flex flex-wrap gap-1 pt-1">
                            {b.items?.map((item, i) => (
                              <span key={i} className="rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 text-xs text-brand-700">
                                {item.clothId?.title || "Item"} · Size {item.size}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className="text-xl font-bold text-brand-900">{formatCurrency(b.totalPrice)}</span>
                          <span className={`badge border text-xs ${STATUS_COLORS[b.status] || "bg-brand-50 text-brand-500"}`}>{b.status}</span>
                          <div className="flex gap-2">
                            {b.status === "pending" && (
                              <button onClick={() => updateStatus(b._id, "confirmed")} className="flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600 hover:bg-emerald-100 transition">
                                <HiCheckCircle size={13} /> Confirm
                              </button>
                            )}
                            {(b.status === "confirmed" || b.status === "pending") && (
                              <button onClick={() => updateStatus(b._id, "returned")} className="flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-100 transition">
                                <HiCheck size={13} /> Returned
                              </button>
                            )}
                            {b.status !== "cancelled" && b.status !== "returned" && (
                              <button onClick={() => updateStatus(b._id, "cancelled")} className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition">
                                <HiX size={13} /> Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ─── USERS ─── */}
            {tab === "Users" && (
              <div className="space-y-4">
                <div className="relative">
                  <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-500" size={16} />
                  <input className="input-apple !pl-9" placeholder="Search by name or email…" value={userSearch} onChange={e => setUserSearch(e.target.value)} />
                </div>

                <div className="glass-card bg-white border border-brand-200 overflow-hidden p-0 shadow-sm">
                  <div className="max-h-[600px] overflow-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-brand-50 text-left border-b border-brand-200">
                        <tr>
                          {["User", "Email", "Phone", "Role", "Bookings", "Status", "Action"].map(h => (
                            <th key={h} className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-brand-700">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((u, i) => (
                          <tr key={u._id} className={`border-t border-brand-100 transition hover:bg-brand-50 ${i % 2 === 0 ? "bg-white" : "bg-brand-50/50"}`}>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-500 text-sm font-bold text-white shadow-sm">
                                  {u.name?.charAt(0).toUpperCase()}
                                </div>
                                <span className="font-medium text-brand-900">{u.name}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-brand-700">{u.email}</td>
                            <td className="px-4 py-3 text-brand-700">{u.phone || "—"}</td>
                            <td className="px-4 py-3">
                              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${u.role === "admin" ? "border-brand-500 bg-brand-500 text-white" : "border-brand-200 bg-brand-50 text-brand-700"}`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center font-semibold text-brand-900">{u.bookingCount ?? 0}</td>
                            <td className="px-4 py-3">
                              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${u.isActive ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-red-200 bg-red-50 text-red-700"}`}>
                                {u.isActive ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {u.role !== "admin" && (
                                <button onClick={() => toggleUser(u._id)}
                                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${u.isActive ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100" : "border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100"}`}>
                                  {u.isActive ? <><HiBan size={13} /> Deactivate</> : <><HiCheck size={13} /> Activate</>}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {filteredUsers.length === 0 && <p className="py-10 text-center text-sm text-brand-500">No users found.</p>}
                  </div>
                </div>
                <p className="text-xs text-brand-500">{filteredUsers.length} user(s) shown</p>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
