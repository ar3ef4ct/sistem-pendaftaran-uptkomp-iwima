import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../../lib/api";
import Swal from "sweetalert2";

const statusConfig = {
  accepted: {
    bannerClass: "bg-emerald-600",
    darkBannerClass: "dark:bg-emerald-700",
    eyebrow: "ANDA DINYATAKAN LULUS",
    title: "Selamat, Anda Dinyatakan Diterima",
    description:
      "Silakan lanjutkan proses berikutnya.",
  },
  rejected: {
    bannerClass: "bg-rose-600",
    darkBannerClass: "dark:bg-rose-700",
    eyebrow: "ANDA DINYATAKAN TIDAK LULUS",
    title: "Mohon Maaf, Anda Belum Berhasil",
    description:
      "Masih ada kesempatan mengikuti seleksi lain atau mendaftar pada periode berikutnya.",
  },
};

export default function SelectionResultPage() {
  const navigate = useNavigate();
  const [applicant, setApplicant] = useState(null);
  const [message, setMessage] = useState("Memuat hasil seleksi...");
  const [loading, setLoading] = useState(true);
  const [myNotes, setMyNotes] = useState([]);
  const [responses, setResponses] = useState({});
  const [notesLoading, setNotesLoading] = useState(true);
  const [notesError, setNotesError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get("/my-status");
        const currentApplicant = response.data.applicant;

        if (currentApplicant.status === "pending" || currentApplicant.status === "verified") {
          navigate("/pendaftaran/dashboard", { replace: true });
          return;
        }

        setApplicant(currentApplicant);
        setMessage("");
        await loadMyNotes();
      } catch (error) {
        setMessage(
          error.response?.data?.message || "Silakan login terlebih dahulu.",
        );
      } finally {
        setLoading(false);
      }
    };

    load();
    // Poll setiap 30 detik untuk handle kasus admin mengubah status
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, [navigate]);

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



  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="panel p-6 sm:p-8">
          <p className="text-sm text-slate-600">Memuat hasil seleksi...</p>
        </section>
      </main>
    );
  }

  const currentConfig = applicant ? statusConfig[applicant.status] : null;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <section className="panel overflow-hidden p-0 lg:flex-1">
          {applicant && currentConfig ? (
            <>
              <div
                className={`${currentConfig.bannerClass} ${currentConfig.darkBannerClass || ''} px-6 py-7 text-white sm:px-8`}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/80">
                  {currentConfig.eyebrow}
                </p>
                <h2 className="mt-3 text-3xl font-black uppercase leading-tight sm:text-4xl">
                  {currentConfig.title}
                </h2>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-white/90 sm:text-base">
                  {currentConfig.description}
                </p>
              </div>

              <div className="grid gap-4 bg-slate-50 dark:bg-slate-900 px-6 py-6 sm:px-8">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                    Nomor Induk Mahasiswa
                  </p>
                  <h3 className="mt-2 text-4xl font-black tracking-tight text-ink dark:text-white sm:text-5xl">
                    {applicant.nim}
                  </h3>
                </div>

                <div className="rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                    Nama Pendaftar
                  </p>
                  <p className="mt-2 text-2xl font-black text-ink sm:text-3xl">
                    {applicant.nama}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Kelas
                    </p>
                    <p className="mt-2 text-lg font-bold text-ink">
                      {applicant.kelas || "-"}
                    </p>
                  </div>
                  <div className="rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Semester
                    </p>
                    <p className="mt-2 text-lg font-bold text-ink">
                      {applicant.semester || "-"}
                    </p>
                  </div>
                </div>

                <div className="rounded-3xl border border-dashed border-slate-300 bg-white dark:bg-slate-800 dark:border-slate-700 p-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  { /* Keep original short message when there are no notes */ }
                  {notesLoading ? (
                    <div className="py-6 text-center">
                      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Memuat notifikasi...</p>
                    </div>
                  ) : notesError ? (
                    <div className="py-4">
                      <p className="text-sm text-rose-600">{notesError}</p>
                    </div>
                  ) : myNotes.length === 0 ? (
                    <>
                      {applicant.status === "accepted" ? (
                        <p>Lanjutkan ke proses administrasi.</p>
                      ) : (
                        <p>
                          Tetap pantau pengumuman terbaru. Kamu masih bisa mengikuti
                          seleksi berikutnya jika dibuka kembali.
                        </p>
                      )}
                      {applicant.catatanAdmin ? (
                        <p className="mt-3 rounded-2xl bg-amber-50 dark:bg-amber-900/20 p-4 text-amber-800 dark:text-amber-200 ring-1 ring-amber-200 dark:ring-amber-900/20">
                          <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-amber-600 dark:text-amber-200">
                            Notifikasi Panitia
                          </span>
                          {applicant.catatanAdmin}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <div className="space-y-4">
                      {myNotes.map(note => (
                        <div key={note.id} className={`p-4 rounded-3xl border ${note.status === 'open' ? 'bg-slate-50 dark:bg-slate-900 border-amber-200 dark:border-amber-700 shadow-sm' : 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-90'}`}>
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-100">
                                {note.adminName?.charAt(0) || 'A'}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-900 dark:text-white">{note.adminName || 'Panitia'}</p>
                                <p className="text-[9px] text-slate-500 dark:text-slate-400">{note.createdAt.split('T')[0]}</p>
                              </div>
                            </div>
                            <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${note.status === 'open' ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'}`}>
                              {note.status === 'open' ? 'Perlu Aksi' : 'Selesai'}
                            </span>
                          </div>

                          <div className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/70 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 mb-3 whitespace-pre-wrap">
                            {note.message}
                          </div>

                          {note.status === 'open' ? (
                            note.respondedAt ? (
                              <div className="bg-primary/10 border border-primary/20 p-3 rounded-2xl">
                                <p className="text-[10px] text-primary/80 font-bold uppercase tracking-wider mb-2">Respons Anda</p>
                                {note.responseButton && (
                                  <span className="inline-block bg-primary text-white text-[10px] px-2.5 py-1 rounded-full font-bold mb-2 shadow-sm shadow-primary/30">✓ {note.responseButton}</span>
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
                                  <span className="inline-block text-emerald-400 text-xs font-bold mb-1">✓ {note.responseButton}</span>
                                )}
                                {note.responseText && (
                                  <p className="text-xs text-slate-400 italic">"{note.responseText}"</p>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>


              </div>
            </>
          ) : null}

          {message ? (
            <div className="p-6 sm:p-8">
              <p className="text-sm text-slate-600">{message}</p>
              <div className="mt-4">
                <Link to="/login" className="button-secondary">
                  Kembali ke Login
                </Link>
              </div>
            </div>
          ) : null}
        </section>

        {/* Di sini dapat ditambahkan konten tambahan jika diperlukan */}
      </div>
    </main>
  );
}
