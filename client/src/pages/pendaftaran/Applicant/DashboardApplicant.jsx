  import { useEffect, useState } from "react";
  import { Link, useNavigate } from "react-router-dom";
  import api from "../../../lib/api";
  import Swal from "sweetalert2";

  export default function DashboardApplicant() {
    const navigate = useNavigate();
    const [applicant, setApplicant] = useState(null);
    const [message, setMessage] = useState("Memuat dashboard...");
    const [loading, setLoading] = useState(true);
    const [myNotes, setMyNotes] = useState([]);
    const [responses, setResponses] = useState({});
    const [editing, setEditing] = useState(false);
    const [showProfileDetails, setShowProfileDetails] = useState(false);
    const [editForm, setEditForm] = useState({
      motivasi: "",
      kelas: "",
      semester: "",
      waktuKuliah: "",
      alamat: "",
      tempatLahir: "",
      tanggalLahir: "",
      jenisKelamin: "",
      noTelpon: "",
      ipk: "",
    });
    const [editLoading, setEditLoading] = useState(false);
    const [editStatus, setEditStatus] = useState("");
    const [notesLoading, setNotesLoading] = useState(true);
    const [notesError, setNotesError] = useState("");

    // Status values for which user should STAY on the dashboard
    // Edit this array to add/remove statuses that must not redirect away
    const keepOnDashboardStatuses = ["rejected", "lulus_tes", "tidak_lulus"];

    // Banner definitions for statuses shown on dashboard (matching style of verified banner)
    const statusBanners = {
      rejected: {
        label: "PENDAFTARAN DITOLAK",
        title: "Maaf, Pendaftaran Anda Ditolak",
        desc: (applicant) => applicant?.catatanAdmin || "Silakan lihat catatan admin untuk detail.",
        className: "bg-rose-600 text-white"
      },
      lulus_tes: {
        label: "LULUS TES",
        title: "Selamat, Anda Lulus Tes",
        desc: () => "Pantau pengumuman jadwal selanjutnya pada menu utama.",
        className: "bg-blue-600 text-white"
      },
      tidak_lulus: {
        label: "TIDAK LULUS",
        title: "Mohon Maaf, Anda Tidak Lulus",
        desc: () => "Terima kasih atas partisipasi Anda. Cek catatan untuk keterangan lebih lanjut.",
        className: "bg-rose-600 text-white"
      }
    };

    const [uploadLoadingTranskrip, setUploadLoadingTranskrip] = useState(false);
    const [uploadLoadingFoto, setUploadLoadingFoto] = useState(false);
    const [uploadLoadingSuratIzin, setUploadLoadingSuratIzin] = useState(false);

    const apiBaseUrl = (import.meta.env.VITE_API_URL || (window.location.port ? `http://${window.location.hostname}:4000/api` : '/api')).replace(/\/api$/, "");
    const buildUploadUrl = (fileName) => `${apiBaseUrl}/uploads/${encodeURIComponent(fileName)}`;

    const loadMyNotes = async () => {
      setNotesLoading(true);
      setNotesError("");

      try {
        const notesRes = await api.get("/my-notes");
        setMyNotes(Array.isArray(notesRes.data.data) ? notesRes.data.data : []);
      } catch (err) {
        console.error("Gagal mengambil catatan", err);
        setNotesError(err.response?.data?.message || "Gagal mengambil catatan dari admin.");
        setMyNotes([]);
      } finally {
        setNotesLoading(false);
      }
    };

    const loadData = async () => {
      try {
        const response = await api.get("/my-status");
        const currentApplicant = response.data.applicant;
        // Redirect to results page only when status is NOT pending/verified and not in keepOnDashboardStatuses
        if (!["pending", "verified", ...keepOnDashboardStatuses].includes(currentApplicant.status)) {
          navigate("/pendaftaran/hasil-seleksi", { replace: true });
          return;
        }
        setApplicant(currentApplicant);
        setEditForm({
          motivasi: currentApplicant.motivasi || "",
          kelas: currentApplicant.kelas || "",
          semester: currentApplicant.semester !== null && currentApplicant.semester !== undefined ? String(currentApplicant.semester) : "",
          waktuKuliah: currentApplicant.waktuKuliah || "",
          alamat: currentApplicant.alamat || "",
          tempatLahir: currentApplicant.tempatLahir || "",
          tanggalLahir: currentApplicant.tanggalLahir ? currentApplicant.tanggalLahir.split("T")[0] : "",
          jenisKelamin: currentApplicant.jenisKelamin || "",
          noTelpon: currentApplicant.noTelpon || "",
          ipk: currentApplicant.ipk !== null && currentApplicant.ipk !== undefined ? String(currentApplicant.ipk) : "",
        });
        setMessage("");
        await loadMyNotes();
      } catch (error) {
        setMessage(error.response?.data?.message || "Silakan login terlebih dahulu.");
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      loadData();
      const interval = setInterval(loadData, 30000);
      return () => clearInterval(interval);
    }, [navigate]);

    const handleEditSubmit = async (e) => {
      e.preventDefault();
      setEditLoading(true);
      setEditStatus("");
      try {
        await api.post("/my-profile", editForm);
        setEditStatus("success");
        setEditing(false);
        loadData();
        Swal.fire({
          icon: "success",
          title: "Profil Diperbarui!",
          text: "Data profil Anda berhasil disimpan.",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (err) {
        setEditStatus(err.response?.data?.message || "Gagal memperbarui data");
      } finally {
        setEditLoading(false);
      }
    };

    const handleRespondNote = async (noteId, buttonLabel) => {
      const text = responses[noteId] || "";
      try {
        const res = await api.put(`/my-notes/${noteId}/respond`, {
          responseButton: buttonLabel,
          responseText: text
        });
        setMyNotes(myNotes.map(n => n.id === noteId ? res.data.data : n));
        setResponses({ ...responses, [noteId]: "" });
        Swal.fire({ icon: "success", title: "Respons terkirim", timer: 1400, showConfirmButton: false });
      } catch (err) {
        Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.message || "Terjadi kesalahan" });
      }
    };

    const handleDirectUpload = async (file, fieldName, setLoader) => {
      if (!file) return;
      setLoader(true);
      const payload = new FormData();
      payload.append(fieldName, file);
      try {
        await api.post("/my-profile", payload);
        loadData();
        Swal.fire({
          icon: "success",
          title: "Berkas Berhasil Diunggah!",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (err) {
        Swal.fire({
          icon: "error",
          title: "Gagal Mengunggah",
          text: err.response?.data?.message || "Gagal mengunggah berkas",
        });
      } finally {
        setLoader(false);
      }
    };

    const downloadTemplate = async () => {
      try {
        const res = await api.get("/applicants/surat-izin/template", {
          responseType: "blob",
        });
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = "surat_izin_orang_tua.pdf";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.URL.revokeObjectURL(url);
      } catch (error) {
        Swal.fire({ icon: "error", title: "Gagal", text: error.response?.data?.message || "Gagal mengunduh template" });
      }
    };

    const handleResign = async () => {
      const result1 = await Swal.fire({
        title: 'Konfirmasi',
        text: 'Apakah Anda yakin untuk mengundurkan diri?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Ya, Mengundurkan Diri',
        cancelButtonText: 'Tidak'
      });

      if (!result1.isConfirmed) return;

      const result2 = await Swal.fire({
        title: 'Alasan Mengundurkan Diri',
        input: 'textarea',
        inputLabel: 'Silakan tuliskan alasan Anda',
        inputPlaceholder: 'Ketik alasan di sini...',
        inputAttributes: {
          'aria-label': 'Ketik alasan di sini'
        },
        showCancelButton: true,
        confirmButtonText: 'Lanjut',
        cancelButtonText: 'Batal',
        inputValidator: (value) => {
          if (!value) {
            return 'Alasan wajib diisi!'
          }
        }
      });

      if (!result2.isConfirmed) return;
      const reason = result2.value;

      const result3 = await Swal.fire({
        title: 'Peringatan Terakhir',
        text: 'Jika Anda mengundurkan diri, akun Anda akan dinonaktifkan dan pendaftaran otomatis ditolak.',
        icon: 'error',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yakin, Nonaktifkan Akun',
        cancelButtonText: 'Batal'
      });

      if (!result3.isConfirmed) return;

      try {
        await api.post('/my-resign', { reason });
        await Swal.fire({
          icon: 'success',
          title: 'Berhasil',
          text: 'Anda telah berhasil mengundurkan diri. Akun Anda dinonaktifkan.',
          confirmButtonText: 'OK'
        });
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/pendaftaran/login', { replace: true });
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Gagal',
          text: err.response?.data?.message || 'Terjadi kesalahan saat mengundurkan diri'
        });
      }
    };

    if (loading) {
      return (
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <section className="panel p-6 sm:p-8">
            <p className="text-sm text-slate-600">Memuat dashboard...</p>
          </section>
        </main>
      );
    }

    // Files completeness only relevant while still in 'pending' state
    const isFilesComplete = applicant?.status === "pending" && applicant?.fileTranskrip && applicant?.fileFoto && applicant?.fileSuratIzin;

    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* NOTIFICATIONS & CRITICAL ACTIONS BANNERS AT THE TOP */}
        {applicant && (
          <div className="mb-6 flex flex-col gap-4">
            {/* Verified Banner */}
            {applicant.status === "verified" && (
              <div className="bg-emerald-600 rounded-3xl px-6 py-5 text-white sm:px-8 shadow-md">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/80">
                  SELAMAT ANDA LOLOS PEMBERKASAN
                </p>
                <h3 className="mt-2 text-2xl font-black uppercase leading-tight sm:text-3xl">
                  Berkas Anda Dinyatakan Valid
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/90">
                  Pantau pengumuman jadwal tes dan wawancara pada menu utama.
                </p>
              </div>
            )}

            {/* Additional status-specific banners (stay on dashboard for these) */}
            {keepOnDashboardStatuses.includes(applicant.status) && statusBanners[applicant.status] && (
              (() => {
                const b = statusBanners[applicant.status];
                return (
                  <div className={`${b.className} rounded-3xl px-6 py-5 sm:px-8 shadow-md`}>
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/80">
                      {b.label}
                    </p>
                    <h3 className="mt-2 text-2xl font-black uppercase leading-tight sm:text-3xl">
                      {b.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-white/90">
                      {typeof b.desc === 'function' ? b.desc(applicant) : b.desc}
                    </p>
                  </div>
                );
              })()
            )}


            {/* Missing Uploads Alert */}
            {applicant.status === "pending" && !isFilesComplete && (
              <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/20 p-6 ring-1 ring-amber-200 dark:ring-amber-900/50 border-l-4 border-amber-500 shadow-sm">
                <div className="flex gap-3">
                  <span className="text-xl">📄</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-400 font-bold">
                      PENTING: DOKUMEN BELUM LENGKAP
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-amber-800 dark:text-amber-300">
                      Anda belum mengunggah berkas wajib:{" "}
                      <strong>
                        {!applicant.fileTranskrip && "Transkrip Nilai, "}
                        {!applicant.fileFoto && "Pas Foto, "}
                        {!applicant.fileSuratIzin && "Surat Izin Orang Tua"}
                      </strong>
                      .
                    </p>
                    <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">
                      Silakan lengkapi berkas pada bagian <b>Dokumen Pendukung</b> di bawah agar admin dapat memproses verifikasi.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="flex-1 flex flex-col gap-6">
            <section className="panel overflow-hidden p-6 sm:p-8">
              <div>
                <h2 className="text-2xl font-black text-ink dark:text-white-500">Dashboard Peserta</h2>
                {message ? (
                  <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">{message}</p>
                ) : null}

                {applicant ? (
                  <div className="mt-6 rounded-4xl bg-slate-50 dark:bg-slate-900/50 p-6">
                    {/* Header/Summary always visible */}
                    <div className="flex justify-between items-start flex-wrap gap-4 border-b border-slate-200/60 dark:border-slate-800 pb-5">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                          Identitas Pendaftar
                        </p>
                        <h3 className="mt-2 text-2xl font-black text-ink dark:text-white-500 sm:text-3xl">
                          {applicant.nama}
                        </h3>
                        <p className="text-sm font-medium text-slate-500 mt-1">NIM: {applicant.nim}</p>
                      </div>
                      <div className="rounded-2xl bg-white dark:bg-slate-800 px-4 py-2.5 shadow-sm border border-slate-100 dark:border-slate-700">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                          Status Verifikasi
                        </p>
                        <p className={`mt-0.5 text-sm font-bold ${applicant.status === "verified" ? "text-emerald-600" : "text-amber-500"
                          }`}>
                          {applicant.status === "verified" ? "Berkas Terverifikasi" : "Menunggu Verifikasi"}
                        </p>
                      </div>
                    </div>

                    {!editing ? (
                      <div className="mt-4">
                        {/* Accordion / Collapsible Details */}
                        <div className={`transition-all duration-300 ease-in-out overflow-hidden ${showProfileDetails ? "max-h-[1200px] opacity-100" : "max-h-0 opacity-0 pointer-events-none"
                          }`}>
                          <div className="grid gap-3 sm:grid-cols-2 pt-2 pb-4">
                            <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
                              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">Kelas</p>
                              <p className="mt-1 text-md font-bold text-ink dark:text-white-500">{applicant.kelas || "-"}</p>
                            </div>
                            <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
                              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">Semester</p>
                              <p className="mt-1 text-md font-bold text-ink dark:text-white-500">{applicant.semester || "-"}</p>
                            </div>
                            <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
                              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">Waktu Kuliah</p>
                              <p className="mt-1 text-md font-bold text-ink dark:text-white-500">{applicant.waktuKuliah || "-"}</p>
                            </div>
                            <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
                              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">IPK</p>
                              <p className="mt-1 text-md font-bold text-ink dark:text-white-500">
                                {applicant.ipk !== null && applicant.ipk !== undefined ? Number(applicant.ipk).toFixed(2) : "-"}
                              </p>
                            </div>
                            <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
                              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">No Telepon</p>
                              <p className="mt-1 text-md font-bold text-ink dark:text-white-500">{applicant.noTelpon || "-"}</p>
                            </div>
                            <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
                              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">Jenis Kelamin</p>
                              <p className="mt-1 text-md font-bold text-ink dark:text-white-500">{applicant.jenisKelamin || "-"}</p>
                            </div>
                            <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
                              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">Tempat Lahir</p>
                              <p className="mt-1 text-md font-bold text-ink dark:text-white-500">{applicant.tempatLahir || "-"}</p>
                            </div>
                            <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm">
                              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">Tanggal Lahir</p>
                              <p className="mt-1 text-md font-bold text-ink dark:text-white-500">
                                {applicant.tanggalLahir ? new Date(applicant.tanggalLahir).toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric"
                                }) : "-"}
                              </p>
                            </div>
                            <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm sm:col-span-2">
                              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">Alamat</p>
                              <p className="mt-1 text-sm text-ink dark:text-white-500 leading-relaxed whitespace-pre-wrap">{applicant.alamat || "-"}</p>
                            </div>
                            <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm sm:col-span-2">
                              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">Motivasi</p>
                              <p className="mt-1 text-sm text-ink dark:text-white-500 leading-relaxed whitespace-pre-wrap">{applicant.motivasi || "-"}</p>
                            </div>
                          </div>
                        </div>

                        {/* Action buttons under collapsible details */}
                        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                          <button
                            type="button"
                            onClick={() => setShowProfileDetails(!showProfileDetails)}
                            className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary-dark transition-colors"
                          >
                            <span>{showProfileDetails ? "Sembunyikan Detail Profil" : "Tampilkan Detail Profil"}</span>
                            <svg
                              className={`h-5 w-5 flex-shrink-0 transform transition-transform duration-200 ${showProfileDetails ? "rotate-180" : ""
                                }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>

                          <div className="flex gap-2 items-center">
                            {applicant.status === "pending" && (
                              <button className="button-secondary text-sm px-4 py-2" onClick={() => setEditing(true)}>
                                Edit Profil
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={handleResign}
                              className="bg-rose-600 hover:bg-rose-700 text-white text-sm px-4 py-2 rounded-xl font-bold transition-colors shadow-sm"
                            >
                              Mengundurkan Diri
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleEditSubmit} className="grid gap-4 mt-6">
                        {editStatus && editStatus !== "success" && (
                          <p className="rounded-2xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{editStatus}</p>
                        )}

                        <div className="grid gap-4 sm:grid-cols-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Kelas</label>
                            <input className="input" value={editForm.kelas} onChange={e => setEditForm(f => ({ ...f, kelas: e.target.value }))} required />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Semester</label>
                            <input className="input" type="number" min="1" value={editForm.semester} onChange={e => setEditForm(f => ({ ...f, semester: e.target.value }))} required />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Waktu Kuliah</label>
                            <select className="input" value={editForm.waktuKuliah} onChange={e => setEditForm(f => ({ ...f, waktuKuliah: e.target.value }))} required>
                              <option value="">Pilih</option>
                              <option value="SIANG">SIANG</option>
                              <option value="MALAM">MALAM</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">No Telepon</label>
                            <input className="input" value={editForm.noTelpon} onChange={e => setEditForm(f => ({ ...f, noTelpon: e.target.value }))} required />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Jenis Kelamin</label>
                            <select className="input" value={editForm.jenisKelamin} onChange={e => setEditForm(f => ({ ...f, jenisKelamin: e.target.value }))} required>
                              <option value="Laki-laki">Laki-laki</option>
                              <option value="Perempuan">Perempuan</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Tempat Lahir</label>
                            <input className="input" value={editForm.tempatLahir} onChange={e => setEditForm(f => ({ ...f, tempatLahir: e.target.value }))} required />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Tanggal Lahir</label>
                            <input className="input" type="date" value={editForm.tanggalLahir} onChange={e => setEditForm(f => ({ ...f, tanggalLahir: e.target.value }))} required />
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">IPK</label>
                            <input className="input" type="number" step="0.01" min="0" max="4" value={editForm.ipk} onChange={e => setEditForm(f => ({ ...f, ipk: e.target.value }))} required />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Alamat</label>
                          <textarea className="input min-h-20" value={editForm.alamat} onChange={e => setEditForm(f => ({ ...f, alamat: e.target.value }))} required />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Motivasi</label>
                          <textarea className="input min-h-28" value={editForm.motivasi} onChange={e => setEditForm(f => ({ ...f, motivasi: e.target.value }))} required />
                        </div>

                        <div className="flex gap-3">
                          <button className="button-primary" type="submit" disabled={editLoading}>
                            {editLoading ? "Menyimpan..." : "Simpan Perubahan"}
                          </button>
                          <button className="button-secondary" type="button" onClick={() => setEditing(false)}>
                            Batal
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ) : null}
              </div>
            </section>

            {/* DEDICATED DOCUMENT UPLOAD CARD */}
            {applicant.status === "pending" && (
            <section className="panel p-6 sm:p-8">
              <h3 className="text-xl font-bold text-ink dark:text-white-500">Dokumen Pendukung</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Unggah file transkrip nilai, pas foto, dan surat izin orang tua Anda sebagai syarat pendaftaran.
              </p>

              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Card 1: Transkrip Nilai */}
                <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-ink dark:text-white-500 text-base">Transkrip Nilai</h4>
                      {applicant?.fileTranskrip ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                          </svg>
                          Telah Diunggah
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/30 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-400 shrink-0">
                          Belum Diunggah
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Format file harus berupa PDF (Maksimal 5MB)</p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2">
                    {applicant?.fileTranskrip ? (
                      <>
                        <a href={buildUploadUrl(applicant.fileTranskrip)} target="_blank" rel="noreferrer" className="text-sm text-primary font-bold hover:underline">
                          Lihat File
                        </a>
                        <label className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer">
                          {uploadLoadingTranskrip ? "Mengunggah..." : "Ganti Berkas"}
                          <input
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            disabled={uploadLoadingTranskrip}
                            onChange={(e) => handleDirectUpload(e.target.files?.[0], "file_transkip", setUploadLoadingTranskrip)}
                          />
                        </label>
                      </>
                    ) : (
                      <div className="w-full">
                        <label className="button-primary cursor-pointer w-full justify-center text-xs py-2">
                          {uploadLoadingTranskrip ? "Mengunggah..." : "Unggah Transkrip (PDF)"}
                          <input
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            disabled={uploadLoadingTranskrip}
                            onChange={(e) => handleDirectUpload(e.target.files?.[0], "file_transkip", setUploadLoadingTranskrip)}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card 2: Pas Foto */}
                <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-ink dark:text-white-500 text-base">Pas Foto</h4>
                      {applicant?.fileFoto ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                          </svg>
                          Telah Diunggah
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/30 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-400 shrink-0">
                          Belum Diunggah
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Foto formal wajah Anda (JPG, JPEG, PNG, Maksimal 5MB)</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between gap-2">
                    {applicant?.fileFoto ? (
                      <>
                        <a href={buildUploadUrl(applicant.fileFoto)} target="_blank" rel="noreferrer" className="text-sm text-primary font-bold hover:underline">
                          Lihat Foto
                        </a>
                        <label className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer">
                          {uploadLoadingFoto ? "Mengunggah..." : "Ganti Foto"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/jpg"
                            className="hidden"
                            disabled={uploadLoadingFoto}
                            onChange={(e) => handleDirectUpload(e.target.files?.[0], "file_foto", setUploadLoadingFoto)}
                          />
                        </label>
                      </>
                    ) : (
                      <div className="w-full">
                        <label className="button-primary cursor-pointer w-full justify-center text-xs py-2">
                          {uploadLoadingFoto ? "Mengunggah..." : "Unggah Pas Foto"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/jpg"
                            className="hidden"
                            disabled={uploadLoadingFoto}
                            onChange={(e) => handleDirectUpload(e.target.files?.[0], "file_foto", setUploadLoadingFoto)}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card 3: Surat Izin Orang Tua */}
                <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-ink dark:text-white-500 text-base">Surat Izin</h4>
                      {applicant?.fileSuratIzin ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                          </svg>
                          Telah Diunggah
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/30 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-400 shrink-0">
                          Belum Diunggah
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                      Unduh template, isi, tanda tangani, lalu unggah kembali dalam format PDF (Maksimal 5MB).
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between gap-2">
                    {applicant?.fileSuratIzin ? (
                      <>
                        <a href={buildUploadUrl(applicant.fileSuratIzin)} target="_blank" rel="noreferrer" className="text-sm text-primary font-bold hover:underline">
                          Lihat File
                        </a>
                        <label className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer">
                          {uploadLoadingSuratIzin ? "Mengunggah..." : "Ganti Berkas"}
                          <input
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            disabled={uploadLoadingSuratIzin}
                            onChange={(e) => handleDirectUpload(e.target.files?.[0], "file_surat_izin", setUploadLoadingSuratIzin)}
                          />
                        </label>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={downloadTemplate}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-dark hover:underline"
                        >Unduh Template
                        </button>

                        <label className="button-primary cursor-pointer text-xs py-1.5 px-4 shrink-0">
                          {uploadLoadingSuratIzin ? "Wait..." : "Unggah (PDF)"}
                          <input
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            disabled={uploadLoadingSuratIzin}
                            onChange={(e) => handleDirectUpload(e.target.files?.[0], "file_surat_izin", setUploadLoadingSuratIzin)}
                          />
                        </label>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                {!isFilesComplete ? (
                  <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/20 p-4 text-xs font-medium text-amber-700 dark:text-amber-400 leading-relaxed border border-amber-200 dark:border-amber-900/50">
                    ⚠️ <b>Penting:</b> Anda wajib mengunggah kedua berkas pendukung {"(Pas Foto dan Transkrip Nilai)"} di atas untuk melengkapi syarat pendaftaran. Berkas akan diperiksa oleh admin setelah Anda mengunggahnya.
                  </div>
                ) : (
                  <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 p-4 text-xs font-medium text-emerald-700 dark:text-emerald-400 leading-relaxed border border-emerald-200 dark:border-emerald-900/50">
                    ✓ Berkas persyaratan lengkap. Tim verifikasi sedang meninjau dokumen pendaftaran Anda.
                  </div>
                )}
              </div>
            </section>
            )}

          </div>

          <section className="lg:w-[400px] lg:shrink-0">
            <div className="panel p-6 sm:p-8 bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-0 overflow-hidden relative">
              {/* Dekorasi Background */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary rounded-full blur-3xl opacity-10 dark:opacity-20 pointer-events-none"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg shadow-primary/30">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">Catatan dari Admin</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">Komunikasi & Evaluasi</p>
                  </div>
                </div>

                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
                  {notesLoading ? (
                    <div className="text-center py-10 bg-slate-100 dark:bg-slate-800/50 rounded-3xl border border-slate-200 dark:border-slate-700">
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Memuat catatan...</p>
                    </div>
                  ) : notesError ? (
                    <div className="text-center py-10 bg-rose-100 dark:bg-rose-950/20 rounded-3xl border border-rose-200 dark:border-rose-700">
                      <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">Gagal memuat catatan</p>
                      <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{notesError}</p>
                    </div>
                  ) : myNotes.length === 0 ? (
                    <div className="text-center py-10 bg-slate-100 dark:bg-slate-800/50 rounded-3xl border border-slate-200 dark:border-slate-700">
                      <div className="w-16 h-16 mx-auto bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-slate-500 dark:text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
                      </div>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Belum Ada Catatan</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Admin belum memberikan catatan untuk Anda.</p>
                    </div>
                  ) : (
                    myNotes.map(note => (
                      <div key={note.id} className={`p-4 rounded-3xl border ${note.status === 'open' ? 'bg-slate-50 dark:bg-slate-900 border-amber-200 dark:border-amber-700 shadow-sm' : 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-90'}`}>
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-100">
                              {note.adminName?.charAt(0) || 'A'}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900 dark:text-white">{note.adminName || 'Admin'}</p>
                              <p className="text-[9px] text-slate-500 dark:text-slate-400">{note.createdAt.split('T')[0]}</p>
                            </div>
                          </div>
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${note.status === 'open' ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 border border-emerald-500/20'}`}>
                            {note.status === 'open' ? 'Perlu Aksi' : 'Selesai'}
                          </span>
                        </div>

                        <div className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/70 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 mb-3 whitespace-pre-wrap">
                          {note.message}
                        </div>

                        {/* Respons Area */}
                        {note.status === 'open' ? (
                          note.respondedAt ? (
                            <div className="bg-primary/10 border border-primary/20 p-3 rounded-2xl">
                              <p className="text-[10px] text-primary/80 font-bold uppercase tracking-wider mb-2">Respons Anda</p>
                              {note.responseButton && (
                                <span className="inline-block bg-primary text-white text-[10px] px-2.5 py-1 rounded-full font-bold mb-2 shadow-sm shadow-primary/30">
                                  ✓ {note.responseButton}
                                </span>
                              )}
                              {note.responseText && (
                                <p className="text-xs text-slate-900 dark:text-white italic bg-slate-100 dark:bg-black/20 p-2 rounded-xl">"{note.responseText}"</p>
                              )}
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 text-center">Menunggu admin menutup catatan ini.</p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <textarea
                                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs rounded-xl p-3 focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none transition-colors"
                                rows="2"
                                placeholder="Balas pesan (opsional)..."
                                value={responses[note.id] || ""}
                                onChange={(e) => setResponses({ ...responses, [note.id]: e.target.value })}
                              />
                              <button
                                onClick={() => handleRespondNote(note.id, note.buttonLabel || "Sudah")}
                                className="w-full bg-primary hover:bg-primary-dark text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-lg shadow-primary/20"
                              >
                                {note.buttonLabel || "Sudah"}
                              </button>
                            </div>
                          )
                        ) : (
                          note.respondedAt && (
                            <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-2xl mt-2">
                              <p className="text-[10px] text-emerald-500/80 font-bold uppercase tracking-wider mb-1">Respons Anda</p>
                              {note.responseButton && (
                                <span className="inline-block text-emerald-400 text-xs font-bold mb-1">
                                  ✓ {note.responseButton}
                                </span>
                              )}
                              {note.responseText && (
                                <p className="text-xs text-slate-400 italic">"{note.responseText}"</p>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    );
  }
