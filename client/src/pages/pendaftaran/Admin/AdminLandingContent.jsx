import React, { useState, useEffect } from "react";
import AdminLayout from "../../../components/AdminLayout";
import api from "../../../lib/api";
import Swal from "sweetalert2";
import PopupPoster from "../../UPT/components/PopupPoster";

// ─── Utility ───────────────────────────────────────────────────────────────
const authHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
});

const statusLabel = (s) =>
  s === "active" ? "Aktif" : s === "post-active" ? "Sudah Lewat" : "Belum Mulai";

const statusBadge = (s) =>
  s === "active"
    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
    : s === "post-active"
      ? "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
      : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";

const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append("image", file);
  const token = localStorage.getItem("token");
  const res = await api.post("/admin/upload", formData, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" }
  });
  return res.data.url;
};

// ─── Main Page ──────────────────────────────────────────────────────────────
export default function AdminLandingContent() {
  const [activeTab, setActiveTab] = useState("timeline");
  const [timelines, setTimelines] = useState([]);
  const [activities, setActivities] = useState([]);
  const [galleries, setGalleries] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [tlRes, acRes, glRes] = await Promise.all([
        api.get("/public/timelines"),
        api.get("/public/activities"),
        api.get("/public/galleries"),
      ]);
      setTimelines(tlRes.data?.data || []);
      setActivities(acRes.data?.data || []);
      setGalleries(glRes.data?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (endpoint, id) => {
    const result = await Swal.fire({
      title: "Hapus item ini?",
      text: "Tindakan ini tidak dapat dibatalkan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
    });
    if (!result.isConfirmed) return;
    try {
      await api.delete(`/admin/${endpoint}/${id}`, authHeaders());
      Swal.fire("Terhapus!", "Item berhasil dihapus.", "success");
      fetchAll();
    } catch {
      Swal.fire("Gagal", "Terjadi kesalahan saat menghapus.", "error");
    }
  };

  const tabs = [
    { key: "timeline", label: "Timeline Pendaftaran" },
    { key: "activity", label: "Kegiatan" },
    { key: "gallery", label: "Galeri" },
    { key: "popup", label: "Popup Iklan" },
  ];

  return (
    <AdminLayout>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-ink dark:text-sand">Manajemen Konten</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Kelola data yang ditampilkan di halaman utama (Landing Page)
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-6 w-fit">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === t.key
                  ? "bg-white dark:bg-slate-700 text-ink dark:text-sand shadow-sm"
                  : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="panel p-8 flex items-center justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <div>
            {activeTab === "timeline" && (
              <TimelineManager
                data={timelines}
                onRefresh={fetchAll}
                onDelete={(id) => handleDelete("timelines", id)}
              />
            )}
            {activeTab === "activity" && (
              <ActivityManager
                data={activities}
                onRefresh={fetchAll}
                onDelete={(id) => handleDelete("activities", id)}
              />
            )}
            {activeTab === "gallery" && (
              <GalleryManager
                data={galleries}
                onRefresh={fetchAll}
                onDelete={(id) => handleDelete("galleries", id)}
              />
            )}
            {activeTab === "popup" && <PopupManager />}
          </div>
        )}
      </main>
    </AdminLayout>
  );
}

// ─── Timeline Manager ────────────────────────────────────────────────────────
const TIMELINE_BLANK = { title: "", description: "", date_string: "", status: "active", icon: "📝" };

function TimelineManager({ data, onRefresh, onDelete }) {
  const [form, setForm] = useState(TIMELINE_BLANK);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      date_string: item.date_string,
      status: item.status,
      icon: item.icon,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => { setEditingId(null); setForm(TIMELINE_BLANK); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/admin/timelines/${editingId}`, form, authHeaders());
        Swal.fire("Berhasil", "Timeline diperbarui.", "success");
      } else {
        await api.post("/admin/timelines", form, authHeaders());
        Swal.fire("Berhasil", "Timeline ditambahkan.", "success");
      }
      setEditingId(null);
      setForm(TIMELINE_BLANK);
      onRefresh();
    } catch {
      Swal.fire("Gagal", "Terjadi kesalahan.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-5 gap-6 items-start">
      {/* Form Panel */}
      <div className="lg:col-span-2 panel p-6">
        <h3 className="font-bold text-lg mb-4 text-ink dark:text-sand">
          {editingId ? "✏️ Edit Timeline" : "➕ Tambah Timeline"}
        </h3>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Icon (emoji)</label>
            <input
              type="text"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              className="input"
              placeholder="📝"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Judul Tahap</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              placeholder="Pembukaan Pendaftaran"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Deskripsi</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input"
              rows="3"
              placeholder="Jelaskan tahap ini..."
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Tanggal / Rentang Waktu</label>
            <input
              type="text"
              value={form.date_string}
              onChange={(e) => setForm({ ...form, date_string: e.target.value })}
              className="input"
              placeholder="12 Jan – 20 Jan 2026"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="input"
            >
              <option value="non-active">Belum Mulai</option>
              <option value="active">Aktif (Sedang Berjalan)</option>
              <option value="post-active">Sudah Lewat</option>
            </select>
          </div>
          <div className="flex gap-2 mt-2">
            <button type="submit" disabled={saving} className="button-primary flex-1">
              {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambahkan"}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancel} className="button-secondary">
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      {/* List Panel */}
      <div className="lg:col-span-3 panel p-6">
        <h3 className="font-bold text-lg mb-4 text-ink dark:text-sand">
          Daftar Timeline ({data.length} tahap)
        </h3>
        {data.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada data timeline. Tambahkan di sebelah kiri.</p>
        ) : (
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[22px] top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700" />
            <div className="grid gap-4">
              {data.map((item, idx) => (
                <div key={item.id} className="flex items-start gap-4 relative">
                  {/* Icon circle */}
                  <div
                    className={`relative z-10 w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center text-lg shadow border-2 ${item.status === "active"
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30"
                        : item.status === "post-active"
                          ? "border-slate-400 bg-slate-100 dark:bg-slate-700"
                          : "border-slate-300 bg-white dark:bg-slate-800"
                      }`}
                  >
                    {item.icon}
                  </div>
                  {/* Content */}
                  <div className="flex-1 bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h4 className="font-bold">{item.title}</h4>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${statusBadge(item.status)}`}>
                            {statusLabel(item.status)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mb-1">{item.date_string}</p>
                        <p className="text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-xs px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => onDelete(item.id)}
                          className="text-xs px-3 py-1 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100 font-semibold"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Activity Manager ────────────────────────────────────────────────────────
const ACTIVITY_BLANK = { title: "", description: "", image: "", images: [], button_text: "Detail" };

function ActivityManager({ data, onRefresh, onDelete }) {
  const [form, setForm] = useState(ACTIVITY_BLANK);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({ 
      title: item.title, 
      description: item.description, 
      image: item.image, 
      images: item.images || (item.image ? [item.image] : []),
      button_text: item.button_text 
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => { setEditingId(null); setForm(ACTIVITY_BLANK); setNewImageUrl(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    // Ensure primary image is in images array if missing
    let finalImages = [...(form.images || [])];
    if (form.image && !finalImages.includes(form.image)) {
      finalImages.unshift(form.image);
    }
    // If no primary image set but we have images, set the first one as primary
    let finalImage = form.image;
    if (!finalImage && finalImages.length > 0) {
      finalImage = finalImages[0];
    }

    const payload = { ...form, image: finalImage, images: finalImages };

    try {
      if (editingId) {
        await api.put(`/admin/activities/${editingId}`, payload, authHeaders());
        Swal.fire("Berhasil", "Kegiatan diperbarui.", "success");
      } else {
        await api.post("/admin/activities", payload, authHeaders());
        Swal.fire("Berhasil", "Kegiatan ditambahkan.", "success");
      }
      setEditingId(null);
      setForm(ACTIVITY_BLANK);
      onRefresh();
    } catch {
      Swal.fire("Gagal", "Terjadi kesalahan.", "error");
    } finally {
      setSaving(false);
    }
  };
  
  const handleAddImage = () => {
    if (!newImageUrl) return;
    setForm(prev => ({ ...prev, images: [...(prev.images || []), newImageUrl] }));
    setNewImageUrl("");
  };

  const handleRemoveImage = (idx) => {
    setForm(prev => {
      const newImages = [...(prev.images || [])];
      const removed = newImages.splice(idx, 1)[0];
      let newPrimary = prev.image;
      if (removed === prev.image) {
        newPrimary = newImages.length > 0 ? newImages[0] : "";
      }
      return { ...prev, images: newImages, image: newPrimary };
    });
  };

  return (
    <div className="grid lg:grid-cols-5 gap-6 items-start">
      {/* Form */}
      <div className="lg:col-span-2 panel p-6">
        <h3 className="font-bold text-lg mb-4 text-ink dark:text-sand">
          {editingId ? "✏️ Edit Kegiatan" : "➕ Tambah Kegiatan"}
        </h3>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Judul Kegiatan</label>
            <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Deskripsi</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" rows="3" required />
          </div>
          
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
            <label className="block text-xs font-semibold text-slate-500 mb-2">Unggah Gambar / Tambah URL</label>
            <div className="flex flex-col gap-2 mb-3">
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  if (e.target.files[0]) {
                    try {
                      const url = await uploadFile(e.target.files[0]);
                      setForm(prev => ({ 
                        ...prev, 
                        images: [...(prev.images || []), url],
                        // auto set primary if first image
                        image: prev.image ? prev.image : url
                      }));
                    } catch (err) { Swal.fire("Gagal", "Gagal mengunggah gambar", "error"); }
                  }
                  e.target.value = "";
                }}
                className="input p-2 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="input text-sm flex-1"
                  placeholder="Atau paste URL gambar..."
                />
                <button type="button" onClick={handleAddImage} className="button-secondary px-3 py-2 text-sm whitespace-nowrap">
                  Tambah
                </button>
              </div>
            </div>

            {/* Image Grid */}
            {form.images && form.images.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-3">
                {form.images.map((img, idx) => (
                  <div key={idx} className="relative group rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 aspect-[4/3]">
                    <div 
                      className="w-full h-full"
                      style={{ background: img.startsWith("http") ? `url(${img}) center/cover` : img }}
                    />
                    
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-2">
                      <button type="button" onClick={() => handleRemoveImage(idx)} className="text-white bg-rose-500 hover:bg-rose-600 rounded-full p-1.5">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                    
                    <label className="absolute bottom-1 left-1 right-1 bg-black/70 rounded px-2 py-1 flex items-center gap-1 cursor-pointer">
                      <input 
                        type="radio" 
                        name="primaryImage" 
                        checked={form.image === img}
                        onChange={() => setForm({ ...form, image: img })}
                        className="w-3 h-3 cursor-pointer"
                      />
                      <span className="text-[10px] text-white">Utama</span>
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Teks Tombol</label>
            <input type="text" value={form.button_text} onChange={(e) => setForm({ ...form, button_text: e.target.value })} className="input" required />
          </div>
          <div className="flex gap-2 mt-2">
            <button type="submit" disabled={saving} className="button-primary flex-1">
              {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambahkan"}
            </button>
            {editingId && <button type="button" onClick={handleCancel} className="button-secondary">Batal</button>}
          </div>
        </form>
      </div>

      {/* List */}
      <div className="lg:col-span-3 panel p-6">
        <h3 className="font-bold text-lg mb-4 text-ink dark:text-sand">Daftar Kegiatan ({data.length})</h3>
        {data.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada kegiatan.</p>
        ) : (
          <div className="grid gap-4">
            {data.map((item) => (
              <div key={item.id} className="flex gap-4 items-start bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                <div
                  className="w-20 h-20 flex-shrink-0 rounded-lg"
                  style={{ background: item.image?.startsWith("http") ? `url(${item.image}) center/cover` : item.image }}
                />
                <div className="flex-1">
                  <h4 className="font-bold mb-1">{item.title}</h4>
                  <p className="text-sm text-slate-500 line-clamp-2">{item.description}</p>
                  <span className="text-xs text-slate-400 mt-1 block">Tombol: {item.button_text}</span>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => handleEdit(item)} className="text-xs px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 font-semibold">Edit</button>
                  <button onClick={() => onDelete(item.id)} className="text-xs px-3 py-1 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100 font-semibold">Hapus</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Gallery Manager ─────────────────────────────────────────────────────────
const GALLERY_BLANK = { image: "", images: [] };

function GalleryManager({ data, onRefresh, onDelete }) {
  const [form, setForm] = useState(GALLERY_BLANK);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleEdit = (item) => { setEditingId(item.id); setForm({ image: item.image, images: [] }); };
  const handleCancel = () => { setEditingId(null); setForm(GALLERY_BLANK); };

  const handleToggleUtama = async (item) => {
    try {
      await api.put(`/admin/galleries/${item.id}`, { 
        image: item.image, 
        is_utama: !(item.is_utama == 1) 
      }, authHeaders());
      onRefresh();
    } catch {
      Swal.fire("Gagal", "Terjadi kesalahan saat mengupdate status utama.", "error");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploading) return;
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/admin/galleries/${editingId}`, form, authHeaders());
        Swal.fire("Berhasil", "Galeri diperbarui.", "success");
      } else {
        if (form.images && form.images.length > 0) {
          await Promise.all(form.images.map(img => 
            api.post("/admin/galleries", { image: img }, authHeaders())
          ));
          Swal.fire("Berhasil", `${form.images.length} Gambar ditambahkan.`, "success");
        } else {
          await api.post("/admin/galleries", form, authHeaders());
          Swal.fire("Berhasil", "Gambar ditambahkan.", "success");
        }
      }
      setEditingId(null);
      setForm(GALLERY_BLANK);
      onRefresh();
    } catch {
      Swal.fire("Gagal", "Terjadi kesalahan.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-5 gap-6 items-start">
      {/* Form */}
      <div className="lg:col-span-2 panel p-6">
        <h3 className="font-bold text-lg mb-4 text-ink dark:text-sand">
          {editingId ? "✏️ Edit Gambar" : "➕ Tambah Gambar Galeri"}
        </h3>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Unggah Gambar</label>
            <input
              type="file"
              accept="image/*"
              multiple={!editingId}
              onChange={async (e) => {
                if (e.target.files.length > 0) {
                  setUploading(true);
                  try {
                    const files = Array.from(e.target.files);
                    const urls = await Promise.all(files.map(f => uploadFile(f)));
                    if (editingId) {
                      setForm({ ...form, image: urls[0] });
                    } else {
                      // Simpan images array & isi image pertama untuk bypass 'required'
                      setForm({ ...form, images: urls, image: urls[0] }); 
                    }
                  } catch (err) { 
                    Swal.fire("Gagal", "Gagal mengunggah gambar", "error"); 
                  } finally {
                    setUploading(false);
                  }
                }
              }}
              className="input p-2 mb-2"
            />
            {!editingId && form.images && form.images.length > 1 ? (
              <p className="text-xs text-blue-500 font-semibold mb-2">{form.images.length} gambar siap ditambahkan.</p>
            ) : (
              <>
                <label className="block text-xs font-semibold text-slate-500 mb-1">ATAU URL Gambar / CSS Gradient</label>
                <input
                  type="text"
                  value={form.image || ""}
                  onChange={(e) => setForm({ ...form, image: e.target.value, images: [] })}
                  className="input"
                  placeholder="https://... atau linear-gradient(...)"
                  required
                />
              </>
            )}
          </div>
          
          {/* Previews */}
          {form.images && form.images.length > 1 ? (
            <div className="grid grid-cols-3 gap-2">
              {form.images.map((img, i) => (
                <div key={i} className="h-20 rounded-xl border border-slate-200 dark:border-slate-700" style={{ background: `url(${img}) center/cover` }} />
              ))}
            </div>
          ) : form.image ? (
            <div
              className="h-32 rounded-xl border border-slate-200 dark:border-slate-700"
              style={{ background: form.image?.startsWith("http") ? `url(${form.image}) center/cover` : form.image }}
            />
          ) : null}

          <div className="flex gap-2 mt-2">
            <button type="submit" disabled={saving || uploading} className="button-primary flex-1">
              {uploading ? "Mengunggah..." : saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambahkan"}
            </button>
            {editingId && <button type="button" onClick={handleCancel} className="button-secondary">Batal</button>}
          </div>
        </form>
      </div>

      {/* Grid */}
      <div className="lg:col-span-3 panel p-6">
        <h3 className="font-bold text-lg mb-4 text-ink dark:text-sand">Foto Galeri ({data.length})</h3>
        {data.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada gambar di galeri.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {data.map((item) => (
              <div key={item.id} className={`relative group rounded-xl overflow-hidden aspect-square border-2 ${item.is_utama == 1 ? 'border-amber-400 shadow-md shadow-amber-200/50' : 'border-slate-200 dark:border-slate-700'}`}>
                {item.is_utama == 1 && (
                  <div className="absolute top-2 left-2 z-10 bg-amber-400 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow flex items-center gap-1">
                    <span>⭐</span> Utama
                  </div>
                )}
                <div
                  className="w-full h-full"
                  style={{ background: item.image?.startsWith("http") ? `url(${item.image}) center/cover` : item.image }}
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-2">
                  <button
                    onClick={() => handleToggleUtama(item)}
                    className="px-3 py-1 bg-amber-500 text-white text-xs rounded-lg font-semibold flex items-center gap-1"
                  >
                    {item.is_utama == 1 ? "Batal Utama" : "⭐ Jadikan Utama"}
                  </button>
                  <div className="flex gap-2 mt-1">
                    <button
                      onClick={() => handleEdit(item)}
                      className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="px-3 py-1 bg-rose-500 text-white text-xs rounded-lg font-semibold"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


// ─── Popup Manager ────────────────────────────────────────────────────────────
function PopupManager() {
  const [form, setForm] = useState({ active: false, image: "", width: "auto", height: "auto", link: "" });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchPopup();
  }, []);

  const fetchPopup = async () => {
    setLoading(true);
    try {
      const res = await api.get("/public/popup");
      if (res.data?.data) {
        setForm({ ...form, ...res.data.data });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setLoading(true);
      try {
        const url = await uploadFile(file);
        setForm({ ...form, image: url });
      } catch (err) {
        Swal.fire("Gagal", "Gagal mengunggah gambar", "error");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/admin/popup", form, authHeaders());
      Swal.fire("Berhasil", "Konfigurasi popup diperbarui.", "success");
    } catch {
      Swal.fire("Gagal", "Terjadi kesalahan.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-slate-500">Memuat konfigurasi...</p>;

  return (
    <>
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Form Panel */}
        <div className="panel p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg text-ink dark:text-sand">⚙️ Konfigurasi Popup Iklan</h3>
            <button onClick={() => setShowPreview(true)} className="button-secondary text-xs px-3 py-1">
              🔍 Preview Popup
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
              <div>
                <p className="font-bold text-sm">Aktifkan Popup</p>
                <p className="text-xs text-slate-500">Tampilkan poster saat pertama kali website dibuka</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-primary"></div>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Unggah Poster</label>
              <input type="file" accept="image/*" onChange={handleFileChange} className="input p-2" />

              <div className="mt-2 flex items-center gap-2">
                <div className="h-px bg-slate-200 flex-1"></div>
                <span className="text-xs text-slate-400">ATAU MASUKKAN TAUTAN</span>
                <div className="h-px bg-slate-200 flex-1"></div>
              </div>

              <input type="text" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="input mt-2" placeholder="https://..." />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Tautan Tujuan (Opsional)</label>
              <input type="text" value={form.link || ""} onChange={(e) => setForm({ ...form, link: e.target.value })} className="input" placeholder="https://..." />
              <p className="text-[10px] text-slate-400 mt-1">Pengunjung akan diarahkan ke link ini jika poster diklik.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Lebar (Width)</label>
                <input type="text" value={form.width} onChange={(e) => setForm({ ...form, width: e.target.value })} className="input" placeholder="auto, 100%, 500px" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Tinggi (Height)</label>
                <input type="text" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} className="input" placeholder="auto, 400px" />
              </div>
            </div>

            <button type="submit" disabled={saving} className="button-primary mt-2">
              {saving ? "Menyimpan..." : "Simpan Konfigurasi"}
            </button>
          </form>
        </div>

        {/* Preview Panel */}
        <div className="panel p-6">
          <h3 className="font-bold text-lg mb-4 text-ink dark:text-sand">Preview Gambar</h3>
          <div className="bg-slate-100 dark:bg-slate-900 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 flex items-center justify-center min-h-[300px] overflow-hidden">
            {form.image ? (
              <img
                src={form.image}
                alt="Preview"
                style={{ width: form.width, height: form.height, objectFit: 'contain' }}
                className="rounded shadow-lg bg-white"
              />
            ) : (
              <p className="text-sm text-slate-400">Belum ada gambar</p>
            )}
          </div>
        </div>
      </div>

      {showPreview && <PopupPoster previewConfig={form} onClosePreview={() => setShowPreview(false)} />}
    </>
  );
}
