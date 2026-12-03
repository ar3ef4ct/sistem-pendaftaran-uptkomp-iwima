import { useEffect, useState } from "react";
import api from "../../../lib/api";
import Swal from "sweetalert2";
import AdminLayout from "../../../components/AdminLayout";
import * as XLSX from "xlsx";

export default function AdminApplicants() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterKelas, setFilterKelas] = useState("");
  const [allItems, setAllItems] = useState([]);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  
  // Notes state
  const [applicantNotes, setApplicantNotes] = useState([]);
  const [newNoteMessage, setNewNoteMessage] = useState("");
  const [newNoteButtonLabel, setNewNoteButtonLabel] = useState("Sudah");
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);

  const apiBaseUrl = (
    import.meta.env.VITE_API_URL || (window.location.port ? `http://${window.location.hostname}:4000/api` : '/api')
  ).replace(/\/api$/, "");

  const buildUploadUrl = (fileName) =>
    `${apiBaseUrl}/uploads/${encodeURIComponent(fileName)}`;

  const load = async () => {
    try {
      const response = await api.get("/admin/applicants", {
        params: { search },
      });

      let data = response.data.data;
      setAllItems(data);

      // Apply client-side filters
      if (filterStatus) {
        data = data.filter((item) => item.applicant?.status === filterStatus);
      }
      if (filterKelas) {
        data = data.filter((item) => item.kelas === filterKelas);
      }

      // Client-side sorting
      data.sort((a, b) => {
        let aVal = a[sortBy];
        let bVal = b[sortBy];

        // Handle nested fields (e.g., applicant.status)
        if (sortBy.includes(".")) {
          const keys = sortBy.split(".");
          aVal = keys.reduce((obj, key) => obj?.[key], a);
          bVal = keys.reduce((obj, key) => obj?.[key], b);
        }

        if (typeof aVal === "string") {
          return sortOrder === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      });

      setItems(data);
      setMeta({ ...response.data.meta, total: data.length });
      setStatus("");
    } catch (error) {
      setStatus(error.response?.data?.message || "Gagal memload data");
    }
  };

  const getUniqueKelas = () => {
    const kelas = [
      ...new Set(allItems.map((item) => item.kelas).filter(Boolean)),
    ];
    return kelas.sort();
  };

  const handleResetFilter = () => {
    setSearch("");
    setFilterStatus("");
    setFilterKelas("");
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const renderSortIcon = (column) => {
    if (sortBy !== column) {
      return (
        <svg
          className="w-4 h-4 inline ml-1 opacity-30"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
          />
        </svg>
      );
    }
    return sortOrder === "asc" ? (
      <svg
        className="w-4 h-4 inline ml-1"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M3 3a1 1 0 000 2h11a1 1 0 100-2H3zM3 7a1 1 0 000 2h7a1 1 0 000-2H3zM3 11a1 1 0 100 2h4a1 1 0 100-2H3z" />
      </svg>
    ) : (
      <svg
        className="w-4 h-4 inline ml-1"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M3 9a1 1 0 000 2h11a1 1 0 100-2H3zM3 5a1 1 0 000 2h7a1 1 0 000-2H3zM3 13a1 1 0 100 2h4a1 1 0 100-2H3z" />
      </svg>
    );
  };

  useEffect(() => {
    load();
  }, [sortBy, sortOrder, filterStatus, filterKelas, search]);

  const statusBadge = (s) => {
    const map = {
      pending: "bg-amber-100 text-amber-700",
      verified: "bg-blue-100 text-blue-700",
      accepted: "bg-emerald-100 text-emerald-700",
      rejected: "bg-rose-100 text-rose-700",
    };
    return (
      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${map[s] || "bg-slate-100 text-slate-600 dark:text-slate-400"}`}>
        {s || "-"}
      </span>
    );
  };

  const updateStatus = async (id, nextStatus) => {
    const actionTitle =
      nextStatus === "accepted" ? "Terima pendaftar" :
        nextStatus === "verified" ? "Verifikasi pendaftar" : "Tolak pendaftar";
    const result = await Swal.fire({
      title: `Konfirmasi: ${actionTitle}`,
      text: `Anda yakin ingin mengubah status pendaftar menjadi ${nextStatus}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

    try {
      await api.put(`/admin/applicants/${id}`, { status: nextStatus });
      await Swal.fire({
        icon: "success",
        title: "Status diperbarui",
        timer: 1400,
        showConfirmButton: false,
      });
      load();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: error.response?.data?.message || "Terjadi kesalahan",
      });
    }
  };

  const handleTinjauBerkas = async (item) => {
    let chosenAction = null;
    await Swal.fire({
      title: "Tinjau Berkas",
      html: `
      <p style="font-size:13px;color:#64748b;margin-bottom:16px">Pilih aksi untuk berkas pendaftar ini:</p>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button id="swal-verif" style="padding:10px;border-radius:10px;background:#059669;color:white;border:none;cursor:pointer;font-weight:600">✓ Verifikasi Berkas</button>
        <button id="swal-tolak" style="padding:10px;border-radius:10px;background:#e11d48;color:white;border:none;cursor:pointer;font-weight:600">✗ Tolak Berkas</button>
      </div>
    `,
      showConfirmButton: false,
      showCancelButton: true,
      cancelButtonText: "Batal",
      didOpen: () => {
        document.getElementById("swal-verif").onclick = () => { chosenAction = "verif"; Swal.close(); };
        document.getElementById("swal-tolak").onclick = () => { chosenAction = "tolak"; Swal.close(); };
      },
    });
    if (chosenAction === "verif") {
      updateStatus(item.id, "verified");
    } else if (chosenAction === "tolak") {
      const { value: pesan, isConfirmed } = await Swal.fire({
        title: "Tolak Berkas",
        input: "textarea",
        inputLabel: "Pesan untuk pendaftar",
        inputPlaceholder: "Contoh: Transkrip tidak terbaca, harap upload ulang...",
        inputAttributes: { rows: 3 },
        showCancelButton: true,
        confirmButtonText: "Kirim",
        cancelButtonText: "Batal",
        confirmButtonColor: "#e11d48",
        inputValidator: (v) => !v && "Pesan tidak boleh kosong",
      });
      if (!isConfirmed) return;
      try {
        await api.put(`/admin/applicants/${item.id}`, { catatanAdmin: pesan });
        Swal.fire({ icon: "success", title: "Pesan terkirim", timer: 1400, showConfirmButton: false });
        load();
      } catch (err) {
        Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.message || "Terjadi kesalahan" });
      }
    }
  };


  const handleExportExcel = async () => {
    const result = await Swal.fire({
      title: "Ekspor ke Excel",
      text: "Pilih data pendaftar yang ingin Anda ekspor:",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ekspor Semua",
      denyButtonText: "Ekspor Terfilter",
      cancelButtonText: "Batal",
      showDenyButton: true,
      confirmButtonColor: "#059669",
      denyButtonColor: "#2563eb",
    });

    if (result.isDismissed) return;

    const isFilteredOnly = result.isDenied;

    Swal.fire({
      title: "Memproses Ekspor...",
      text: "Mohon tunggu sebentar, sedang mengambil data dari server.",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const response = await api.get("/admin/applicants", {
        params: { limit: 999999 },
      });

      let data = response.data.data;

      if (isFilteredOnly) {
        if (search) {
          const s = search.toLowerCase();
          data = data.filter(
            (item) =>
              item.nim?.toLowerCase().includes(s) ||
              item.nama?.toLowerCase().includes(s)
          );
        }
        if (filterStatus) {
          data = data.filter((item) => item.applicant?.status === filterStatus);
        }
        if (filterKelas) {
          data = data.filter((item) => item.kelas === filterKelas);
        }
      }

      data.sort((a, b) => {
        let aVal = a[sortBy];
        let bVal = b[sortBy];

        if (sortBy.includes(".")) {
          const keys = sortBy.split(".");
          aVal = keys.reduce((obj, key) => obj?.[key], a);
          bVal = keys.reduce((obj, key) => obj?.[key], b);
        }

        if (typeof aVal === "string") {
          return sortOrder === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      });

      const mappedData = data.map((item) => ({
        NIM: item.nim || "-",
        Nama: item.nama || "-",
        Alamat: item.applicant?.alamat || "-",
        "Tempat Lahir": item.applicant?.tempatLahir || "-",
        "Tanggal Lahir": item.applicant?.tanggalLahir ? new Date(item.applicant.tanggalLahir).toLocaleDateString("id-ID") : "-",
        "Jenis Kelamin": item.applicant?.jenisKelamin || "-",
        "No Telepon": item.applicant?.noTelpon || "-",
        Kelas: item.kelas || "-",
        Semester: item.semester || "-",
        "Waktu Kuliah": item.applicant?.waktuKuliah || "-",
        IPK: item.applicant?.ipk !== null && item.applicant?.ipk !== undefined ? item.applicant.ipk : "-",
        Motivasi: item.applicant?.motivasi || "-",
        Status: item.applicant?.status || "-",
      }));

      const worksheet = XLSX.utils.json_to_sheet(mappedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Pendaftar");

      const maxColWidths = {};
      mappedData.forEach((row) => {
        Object.keys(row).forEach((key) => {
          const val = String(row[key]);
          maxColWidths[key] = Math.max(maxColWidths[key] || key.length, val.length);
        });
      });
      worksheet["!cols"] = Object.keys(maxColWidths).map((key) => ({
        wch: maxColWidths[key] + 5,
      }));

      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = isFilteredOnly
        ? `Data_Pendaftar_Terfilter_${dateStr}.xlsx`
        : `Data_Pendaftar_Semua_${dateStr}.xlsx`;

      XLSX.writeFile(workbook, fileName);

      Swal.close();

      Swal.fire({
        icon: "success",
        title: "Ekspor Berhasil",
        text: `Data pendaftar berhasil diekspor ke file ${fileName}`,
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.close();
      Swal.fire({
        icon: "error",
        title: "Ekspor Gagal",
        text: error.response?.data?.message || "Terjadi kesalahan saat memproses data",
      });
    }
  };

  useEffect(() => {
    if (selectedApplicant) {
      const updated = allItems.find(a => a.id === selectedApplicant.id);
      if (updated) {
        setSelectedApplicant(updated);
      }
      
      // Fetch notes
      const fetchNotes = async () => {
        try {
          const res = await api.get(`/admin/applicants/${selectedApplicant.id}/notes`);
          setApplicantNotes(res.data.data || []);
        } catch (err) {
          console.error("Gagal mengambil catatan", err);
        }
      };
      fetchNotes();
    }
  }, [allItems, selectedApplicant?.id]);

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!newNoteMessage.trim()) return;
    setIsSubmittingNote(true);
    try {
      const res = await api.post(`/admin/applicants/${selectedApplicant.id}/notes`, {
        message: newNoteMessage,
        buttonLabel: newNoteButtonLabel || "Sudah",
      });
      setApplicantNotes([res.data.data, ...applicantNotes]);
      setNewNoteMessage("");
      setNewNoteButtonLabel("Sudah");
      Swal.fire({ icon: "success", title: "Catatan terkirim", timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.message || "Terjadi kesalahan" });
    } finally {
      setIsSubmittingNote(false);
    }
  };

  const handleCloseNote = async (noteId) => {
    try {
      const res = await api.put(`/admin/notes/${noteId}/close`);
      setApplicantNotes(applicantNotes.map(n => n.id === noteId ? res.data.data : n));
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.message || "Terjadi kesalahan" });
    }
  };

  return (
    <AdminLayout>
      <main className="mx-auto max-w-8xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="panel p-6 sm:p-8">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-2xl font-black text-ink dark:text-sand">
                  Daftar Pendaftar
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Total: {items.length} / {allItems.length} data
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  className="button-secondary text-sm flex items-center gap-2 border-blue-200 text-blue-600 hover:border-blue-400 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-900/30"
                  onClick={() => {
                    load();
                  }}
                  title="Refresh data"
                >
                  <svg className={`w-4 h-4 transition-transform`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Refresh
                </button>
                <button
                  className="button-secondary text-sm bg-emerald-600 hover:bg-emerald-700 text-white hover:text-white border-transparent flex items-center gap-2"
                  onClick={handleExportExcel}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Ekspor ke Excel
                </button>
                <button className="button-secondary text-sm" onClick={handleResetFilter}>
                  Reset Filter
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-4">
              <input
                className="input"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari NIM / nama"
              />
              <select className="input" value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}>
                <option value="">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
              <select className="input" value={filterKelas} onChange={(event) => setFilterKelas(event.target.value)}>
                <option value="">Semua Kelas</option>
                {getUniqueKelas().map((kelas) => (
                  <option key={kelas} value={kelas}>{kelas || "Tidak ada kelas"}</option>
                ))}
              </select>
            </div>
          </div>

          {status ? (
            <p className="mt-4 text-sm text-rose-600">{status}</p>
          ) : null}
          {items.length === 0 && !status ? (
            <div className="mt-6 text-center py-8 text-slate-500">
              <p>Tidak ada data yang sesuai dengan filter</p>
            </div>
          ) :
            <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200 dark:border-slate-700">
              <table className="w-full divide-y divide-slate-200 bg-white dark:bg-slate-800 text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800 text-left text-slate-600 dark:text-slate-400">
                  <tr>
                    <th className="cursor-pointer px-4 py-3 font-semibold transition hover:bg-slate-100 hover:text-primary select-none" onClick={() => handleSort("nim")}>
                      <span className="flex items-center gap-2">NIM{renderSortIcon("nim")}</span>
                    </th>
                    <th className="cursor-pointer px-4 py-3 font-semibold transition hover:bg-slate-100 hover:text-primary select-none" onClick={() => handleSort("nama")}>
                      <span className="flex items-center gap-2">Nama{renderSortIcon("nama")}</span>
                    </th>
                    <th className="cursor-pointer px-4 py-3 font-semibold transition hover:bg-slate-100 hover:text-primary select-none" onClick={() => handleSort("kelas")}>
                      <span className="flex items-center gap-2">Kelas{renderSortIcon("kelas")}</span>
                    </th>
                    <th className="cursor-pointer px-4 py-3 font-semibold transition hover:bg-slate-100 hover:text-primary select-none" onClick={() => handleSort("applicant.ipk")}>
                      <span className="flex items-center gap-2">IPK{renderSortIcon("applicant.ipk")}</span>
                    </th>
                    <th className="cursor-pointer px-4 py-3 font-semibold transition hover:bg-slate-100 hover:text-primary select-none" onClick={() => handleSort("applicant.status")}>
                      <span className="flex items-center gap-2">Status{renderSortIcon("applicant.status")}</span>
                    </th>
                    <th className="px-4 py-3 font-semibold w-32">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 align-middle">{item.nim}</td>
                      <td className="px-4 py-3 align-middle">
                        {item.nama}
                        {item.applicant?.jenisKelamin === "Laki-laki" && <span className="ml-1.5 text-blue-500" title="Laki-laki">♂</span>}
                        {item.applicant?.jenisKelamin === "Perempuan" && <span className="ml-1.5 text-pink-500" title="Perempuan">♀</span>}
                        {item.isActive === false && <span className="ml-2 bg-rose-100 text-rose-600 text-[10px] px-2 py-0.5 rounded-full font-bold">Resigned</span>}
                      </td>
                      <td className="px-4 py-3 align-middle">{item.kelas || "-"}</td>
                      <td className="px-4 py-3 align-middle">
                        {item.applicant?.ipk !== null && item.applicant?.ipk !== undefined ? item.applicant.ipk.toFixed(2) : "-"}
                      </td>
                      <td className="px-4 py-3 align-middle">{statusBadge(item.applicant?.status)}</td>
                      <td className="whitespace-nowrap px-4 py-3 align-middle">
                        <div className="flex items-center gap-2">
                          <button
                            className="button-secondary text-slate-700 border-slate-200 dark:border-slate-700 hover:border-slate-600 text-xs py-1.5 px-3"
                            onClick={() => setSelectedApplicant(item)}
                          >
                            Detail
                          </button>
                          <button
                            className="inline-flex items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 p-2 text-rose-600 transition hover:border-rose-600 hover:bg-rose-100"
                            onClick={async () => {
                              const confirm = await Swal.fire({
                                title: "Hapus pendaftar",
                                text: "Aksi ini akan menghapus pendaftar (soft delete). Lanjutkan?",
                                icon: "warning",
                                showCancelButton: true,
                                confirmButtonText: "Hapus",
                              });
                              if (!confirm.isConfirmed) return;
                              try {
                                await api.delete(`/admin/applicants/${item.id}`);
                                Swal.fire({ icon: "success", title: "Dihapus", timer: 1200, showConfirmButton: false });
                                load();
                              } catch (err) {
                                Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.message || "Terjadi kesalahan" });
                              }
                            }}
                            title="Hapus pendaftar"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          }
        </section>
      </main>

      {/* ============ DETAIL MODAL - 3 Column Layout ============ */}
      {selectedApplicant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-6xl max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-slate-800 shadow-2xl overflow-hidden animate-slide-up">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 px-6 py-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-lg shrink-0">
                  {selectedApplicant.nama?.charAt(0)?.toUpperCase() || "?"}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-ink dark:text-sand">
                    {selectedApplicant.nama}
                    {selectedApplicant.applicant?.jenisKelamin === "Laki-laki" && <span className="ml-1.5 text-blue-500" title="Laki-laki">♂</span>}
                    {selectedApplicant.applicant?.jenisKelamin === "Perempuan" && <span className="ml-1.5 text-pink-500" title="Perempuan">♀</span>}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-500">{selectedApplicant.nim}</span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    {statusBadge(selectedApplicant.applicant?.status)}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedApplicant(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body - 3 Column Layout */}
            <div className="flex-1 overflow-y-auto">
              {selectedApplicant.isActive === false && (
                <div className="bg-rose-50 border-b border-rose-200 px-6 py-3">
                  <p className="text-sm text-rose-700 font-semibold flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    Akun ini telah mengundurkan diri
                  </p>
                  <p className="text-xs text-rose-600 mt-1 pl-7">Alasan: {selectedApplicant.applicant?.resignReason || "-"}</p>
                </div>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-700">

                {/* ── LEFT COLUMN: Identitas ── */}
                <div className="p-5 space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    Identitas
                  </h4>
                  <div className="space-y-0">
                    {[
                      { label: "Kelas", value: selectedApplicant.kelas },
                      { label: "Semester", value: selectedApplicant.semester },
                      { label: "Waktu Kuliah", value: selectedApplicant.applicant?.waktuKuliah },
                      { label: "IPK", value: selectedApplicant.applicant?.ipk !== null && selectedApplicant.applicant?.ipk !== undefined ? selectedApplicant.applicant.ipk.toFixed(2) : null },
                      { label: "Jenis Kelamin", value: selectedApplicant.applicant?.jenisKelamin },
                      { label: "Tempat Lahir", value: selectedApplicant.applicant?.tempatLahir },
                      { label: "Tanggal Lahir", value: selectedApplicant.applicant?.tanggalLahir ? new Date(selectedApplicant.applicant.tanggalLahir).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : null },
                      { label: "No Telepon", value: selectedApplicant.applicant?.noTelpon },
                    ].map((field) => (
                      <div key={field.label} className="flex items-start justify-between gap-2 py-2 border-b border-dashed border-slate-100 dark:border-slate-700 last:border-0">
                        <span className="text-xs text-slate-400 shrink-0">{field.label}</span>
                        <span className="text-xs font-semibold text-ink dark:text-sand text-right">{field.value || "-"}</span>
                      </div>
                    ))}
                  </div>

                  {/* Alamat */}
                  <div className="pt-3">
                    <p className="text-xs text-slate-400 mb-1">Alamat</p>
                    <p className="text-xs text-ink dark:text-sand leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-900/50 rounded-xl p-2.5 border border-slate-100 dark:border-slate-700">
                      {selectedApplicant.applicant?.alamat || "-"}
                    </p>
                  </div>
                </div>

                {/* ── CENTER COLUMN: Dokumen & Motivasi ── */}
                <div className="p-5 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    Dokumen & Berkas
                  </h4>

                  <div className="space-y-2.5">
                    {/* Transkrip */}
                    <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 transition hover:border-slate-300">
                      <div className={`flex items-center justify-center w-9 h-9 rounded-xl shrink-0 ${selectedApplicant.applicant?.fileTranskrip ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink dark:text-sand">Transkrip Nilai</p>
                        <p className={`text-xs ${selectedApplicant.applicant?.fileTranskrip ? "text-emerald-600" : "text-rose-500"}`}>
                          {selectedApplicant.applicant?.fileTranskrip ? "Sudah diupload" : "Belum diupload"}
                        </p>
                      </div>
                      {selectedApplicant.applicant?.fileTranskrip && (
                        <a href={buildUploadUrl(selectedApplicant.applicant.fileTranskrip)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition shrink-0">Buka →</a>
                      )}
                    </div>

                    {/* Pas Foto */}
                    <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 transition hover:border-slate-300">
                      <div className={`flex items-center justify-center w-9 h-9 rounded-xl shrink-0 ${selectedApplicant.applicant?.fileFoto ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink dark:text-sand">Pas Foto</p>
                        <p className={`text-xs ${selectedApplicant.applicant?.fileFoto ? "text-emerald-600" : "text-rose-500"}`}>
                          {selectedApplicant.applicant?.fileFoto ? "Sudah diupload" : "Belum diupload"}
                        </p>
                      </div>
                      {selectedApplicant.applicant?.fileFoto && (
                        <a href={buildUploadUrl(selectedApplicant.applicant.fileFoto)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition shrink-0">Buka →</a>
                      )}
                    </div>

                    {/* Surat Izin Orang Tua */}
                    <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 transition hover:border-slate-300">
                      <div className={`flex items-center justify-center w-9 h-9 rounded-xl shrink-0 ${selectedApplicant.applicant?.fileSuratIzin ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink dark:text-sand">Surat Izin Orang Tua</p>
                        <p className={`text-xs ${selectedApplicant.applicant?.fileSuratIzin ? "text-emerald-600" : "text-rose-500"}`}>
                          {selectedApplicant.applicant?.fileSuratIzin ? "Sudah diupload" : "Belum diupload"}
                        </p>
                      </div>
                      {selectedApplicant.applicant?.fileSuratIzin && (
                        <a href={buildUploadUrl(selectedApplicant.applicant.fileSuratIzin)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition shrink-0">Buka →</a>
                      )}
                    </div>
                  </div>

                  {/* Motivasi */}
                  <div className="pt-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      Motivasi
                    </p>
                    <div className="text-sm text-ink dark:text-sand leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-900/50 rounded-xl p-3 border border-slate-100 dark:border-slate-700 max-h-32 overflow-y-auto">
                      {selectedApplicant.applicant?.motivasi || "-"}
                    </div>
                  </div>
                </div>

                {/* ── RIGHT COLUMN: Catatan & Aksi ── */}
                <div className="p-5 space-y-4 flex flex-col">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
                    Catatan & Aksi
                  </h4>

                  {/* Status Progression */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50 dark:bg-slate-900/50">
                    <p className="text-xs text-slate-400 mb-2">Alur Status</p>
                    <div className="flex items-center gap-1">
                      {["pending", "verified", "accepted"].map((s, i) => {
                        const currentStatus = selectedApplicant.applicant?.status;
                        const statusOrder = { pending: 0, verified: 1, accepted: 2, rejected: -1 };
                        const isActive = statusOrder[currentStatus] >= statusOrder[s];
                        const isRejected = currentStatus === "rejected";
                        return (
                          <div key={s} className="flex items-center gap-1 flex-1">
                            <div className={`h-1.5 rounded-full flex-1 transition-all ${isRejected ? "bg-rose-200" : isActive ? "bg-emerald-400" : "bg-slate-200 dark:bg-slate-600"}`} />
                            {i < 2 && <div className="w-0" />}
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between mt-1.5">
                      <span className="text-[10px] text-slate-400">Pending</span>
                      <span className="text-[10px] text-slate-400">Verified</span>
                      <span className="text-[10px] text-slate-400">Accepted</span>
                    </div>
                    {selectedApplicant.applicant?.status === "rejected" && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-rose-600 font-semibold">
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                        Ditolak (Rejected)
                      </div>
                    )}
                  </div>

                  {/* Catatan Admin Interaktif */}
                  <div className="flex-1 flex flex-col h-full max-h-[500px]">
                    <p className="text-xs text-slate-400 mb-2 font-bold">Catatan & Komunikasi</p>
                    <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                      {/* Notes List */}
                      <div className="flex-1 p-3 overflow-y-auto space-y-3">
                        {applicantNotes.length === 0 ? (
                          <div className="text-center py-6 text-slate-400 text-xs italic">
                            Belum ada catatan
                          </div>
                        ) : (
                          applicantNotes.map(note => (
                            <div key={note.id} className={`p-3 rounded-xl border text-sm ${note.status === 'open' ? 'bg-white dark:bg-slate-800 border-amber-200 dark:border-amber-900 shadow-sm' : 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-75'}`}>
                              <div className="flex justify-between items-start mb-2">
                                <span className="font-semibold text-xs text-slate-600 dark:text-slate-400">{note.adminName || 'Admin'}</span>
                                <div className="flex items-center gap-2">
                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${note.status === 'open' ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-500'}`}>
                                    {note.status === 'open' ? 'Open' : 'Selesai'}
                                  </span>
                                  {note.status === 'open' && (
                                    <button onClick={() => handleCloseNote(note.id)} className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" title="Tutup catatan ini">
                                      ✖
                                    </button>
                                  )}
                                </div>
                              </div>
                              <p className="text-ink dark:text-sand whitespace-pre-wrap leading-relaxed">{note.message}</p>
                              
                              {/* Response from applicant */}
                              {note.respondedAt && (
                                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                                  <p className="text-[10px] text-slate-400 font-semibold mb-1">Respons Pendaftar:</p>
                                  {note.responseButton && (
                                    <span className="inline-block bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold mb-1">
                                      ✓ {note.responseButton}
                                    </span>
                                  )}
                                  {note.responseText && (
                                    <p className="text-xs text-slate-600 dark:text-slate-400 italic">"{note.responseText}"</p>
                                  )}
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                      
                      {/* New Note Form */}
                      <form onSubmit={handleCreateNote} className="p-3 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                        <textarea 
                          className="input text-xs resize-none h-16 mb-2" 
                          placeholder="Tulis catatan baru (misal: Foto kurang jelas...)"
                          value={newNoteMessage}
                          onChange={e => setNewNoteMessage(e.target.value)}
                        />
                        <div className="flex items-center gap-2">
                          <input 
                            type="text" 
                            className="input text-xs py-1.5 flex-1" 
                            placeholder="Tombol respon (default: Sudah)"
                            value={newNoteButtonLabel}
                            onChange={e => setNewNoteButtonLabel(e.target.value)}
                            title="Label tombol untuk pendaftar"
                          />
                          <button 
                            type="submit" 
                            disabled={isSubmittingNote || !newNoteMessage.trim()}
                            className="button-primary text-xs py-1.5 px-3 whitespace-nowrap"
                          >
                            {isSubmittingNote ? "Mengirim..." : "Kirim"}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                    <p className="text-xs text-slate-400">Aksi Cepat</p>
                    <button
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-600 py-2.5 px-4 text-sm font-semibold transition hover:bg-yellow-100 hover:border-yellow-300"
                      onClick={async () => {
                        const confirm = await Swal.fire({
                          title: "Reset Password ke NIM",
                          html: `Password akan diset ulang menjadi NIM pendaftar dan ditampilkan sekali kepada admin. Lanjutkan?`,
                          icon: "warning",
                          showCancelButton: true,
                          confirmButtonText: "Reset",
                          cancelButtonText: "Batal",
                          confirmButtonColor: "#b45309",
                        });
                        if (!confirm.isConfirmed) return;
                        try {
                          const res = await api.put(`/admin/applicants/${selectedApplicant.id}/reset-password`);
                          const newPass = res.data?.newPassword || "";
                          await Swal.fire({
                            title: 'Password Direset',
                            html: `<p class="text-sm">Password sementara untuk <strong>${selectedApplicant.nama}</strong> (NIM: <strong>${selectedApplicant.nim}</strong>) adalah:</p><p style="margin-top:8px;font-weight:700;word-break:break-all">${newPass}</p><p style="margin-top:8px;font-size:12px;color:#475569">Beritahu pengguna untuk mengganti password ini setelah login.</p>`,
                            icon: 'success',
                          });
                          load();
                        } catch (err) {
                          Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.message || "Terjadi kesalahan" });
                        }
                      }}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0-3.866-3.582-7-8-7v12a4 4 0 004 4h8a4 4 0 004-4v-5c-4.418 0-8-3.134-8-7z" /></svg>
                      Reset Password ke NIM
                    </button>
                    {selectedApplicant.isActive === false ? (
                      <button
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-600 py-2.5 px-4 text-sm font-semibold transition hover:bg-emerald-100 hover:border-emerald-300"
                        onClick={async () => {
                          const confirm = await Swal.fire({
                            title: "Aktifkan Kembali",
                            text: "Apakah Anda yakin ingin mengaktifkan kembali akun ini?",
                            icon: "warning",
                            showCancelButton: true,
                            confirmButtonText: "Ya, Aktifkan",
                            cancelButtonText: "Batal"
                          });
                          if (!confirm.isConfirmed) return;
                          try {
                            await api.put(`/admin/applicants/${selectedApplicant.id}/reactivate`);
                            Swal.fire({ icon: "success", title: "Berhasil", text: "Akun berhasil diaktifkan kembali.", timer: 1500, showConfirmButton: false });
                            load();
                            setSelectedApplicant(null);
                          } catch (err) {
                            Swal.fire({ icon: "error", title: "Gagal", text: err.response?.data?.message || "Terjadi kesalahan" });
                          }
                        }}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                        Aktifkan Kembali (Reactivate)
                      </button>
                    ) : (
                      <>
                        {selectedApplicant.applicant?.status === "pending" && (
                          <button
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-600 py-2.5 px-4 text-sm font-semibold transition hover:bg-blue-100 hover:border-blue-300"
                            onClick={() => handleTinjauBerkas(selectedApplicant)}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                            Tinjau Berkas
                          </button>
                        )}
                    {selectedApplicant.applicant?.status === "verified" && (
                      <>
                        <button
                          className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-600 py-2.5 px-4 text-sm font-semibold transition hover:bg-emerald-100 hover:border-emerald-300"
                          onClick={() => updateStatus(selectedApplicant.id, "accepted")}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                          Terima (Accept)
                        </button>
                        <button
                          className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-600 py-2.5 px-4 text-sm font-semibold transition hover:bg-rose-100 hover:border-rose-300"
                          onClick={() => updateStatus(selectedApplicant.id, "rejected")}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          Tolak (Reject)
                        </button>
                      </>
                    )}
                    {selectedApplicant.applicant?.status === "accepted" && (
                      <button
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-600 py-2.5 px-4 text-sm font-semibold transition hover:bg-rose-100 hover:border-rose-300"
                        onClick={() => updateStatus(selectedApplicant.id, "rejected")}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        Tolak (Reject)
                      </button>
                    )}
                    {selectedApplicant.applicant?.status === "rejected" && (
                      <button
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-600 py-2.5 px-4 text-sm font-semibold transition hover:bg-blue-100 hover:border-blue-300"
                        onClick={() => updateStatus(selectedApplicant.id, "verified")}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                        Kembalikan Status
                      </button>
                    )}
                      </>
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-6 py-3">
              <button
                onClick={() => setSelectedApplicant(null)}
                className="button-secondary text-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
