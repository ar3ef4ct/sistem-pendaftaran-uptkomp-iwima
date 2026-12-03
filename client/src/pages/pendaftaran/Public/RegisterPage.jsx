import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../lib/api";
import Swal from "sweetalert2";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nim: "",
    nama: "",
    alamat: "",
    tempatLahir: "",
    tanggalLahir: "",
    jenisKelamin: "",
    noTelpon: "",
    kelas: "", // Class code (e.g. IF22B)
    semester: "", // Semester number
    waktuKuliah: "", // SIANG / MALAM
    ipk: "",
    motivasi: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus({ type: "", message: "" });

    const emptyFields = [];
    if (!form.nim.trim()) emptyFields.push("NIM");
    if (!form.nama.trim()) emptyFields.push("Nama Lengkap");
    if (!form.alamat.trim()) emptyFields.push("Alamat");
    if (!form.tempatLahir.trim()) emptyFields.push("Tempat Lahir");
    if (!form.tanggalLahir.trim()) emptyFields.push("Tanggal Lahir");
    if (!form.jenisKelamin) emptyFields.push("Jenis Kelamin");
    if (!form.noTelpon.trim()) emptyFields.push("No Telepon");
    if (!form.kelas.trim()) emptyFields.push("Kelas");
    if (!form.semester.trim()) emptyFields.push("Semester");
    if (!form.waktuKuliah) emptyFields.push("Waktu Kuliah");
    if (!form.ipk.trim()) emptyFields.push("IPK");
    if (!form.motivasi.trim()) emptyFields.push("Motivasi");

    if (emptyFields.length > 0) {
      setStatus({
        type: "error",
        message: `Field berikut harus diisi: ${emptyFields.join(", ")}`,
      });
      setLoading(false);
      return;
    }

    try {
      const response = await api.post("/register", form);

      localStorage.setItem("role", response.data.data?.role || "applicant");
      await Swal.fire({
        icon: "success",
        title: "Pendaftaran Berhasil!",
        text: "Kamu bisa login menggunakan NIM sebagai username dan password.",
        confirmButtonText: "Login Sekarang",
        confirmButtonColor: "#0642DA",
      });
      navigate("/pendaftaran/login");
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.message || "Gagal mengirim pendaftaran",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="panel p-6 sm:p-8">
        <h2 className="text-2xl font-black text-ink dark:text-white transition-colors duration-300">Registrasi Pendaftar</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Isi data dengan benar. Password akun akan dibuat otomatis dari NIM.
        </p>

        {status.message ? (
          <div
            className={`mt-6 rounded-2xl px-4 py-3 text-sm ${status.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
          >
            {status.message}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">NIM (Nomor Induk Mahasiswa) <span className="text-rose-600">*</span></label>
            <input
              className="input"
              name="nim"
              value={form.nim}
              onChange={updateField}
              placeholder="NIM Anda"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Lengkap <span className="text-rose-600">*</span></label>
            <input
              className="input"
              name="nama"
              value={form.nama}
              onChange={updateField}
              placeholder="Nama lengkap sesuai KTM/KTP"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Alamat Lengkap <span className="text-rose-600">*</span></label>
            <textarea
              className="input min-h-20"
              name="alamat"
              value={form.alamat}
              onChange={updateField}
              placeholder="Alamat domisili saat ini"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Tempat Lahir <span className="text-rose-600">*</span></label>
              <input
                className="input"
                name="tempatLahir"
                value={form.tempatLahir}
                onChange={updateField}
                placeholder="Contoh: Jakarta"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Tanggal Lahir <span className="text-rose-600">*</span></label>
              <input
                className="input"
                name="tanggalLahir"
                type="date"
                value={form.tanggalLahir}
                onChange={updateField}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Jenis Kelamin <span className="text-rose-600">*</span></label>
              <select
                className="input"
                name="jenisKelamin"
                value={form.jenisKelamin}
                onChange={updateField}
                required
              >
                <option value="">Pilih Jenis Kelamin</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">No Telepon / WhatsApp <span className="text-rose-600">*</span></label>
              <input
                className="input"
                name="noTelpon"
                value={form.noTelpon}
                onChange={updateField}
                placeholder="Contoh: 081234567890"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Kelas <span className="text-rose-600">*</span></label>
              <input
                className="input"
                name="kelas"
                value={form.kelas}
                onChange={updateField}
                placeholder="Contoh: p51"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Semester <span className="text-rose-600">*</span></label>
              <input
                className="input"
                name="semester"
                type="number"
                min="1"
                max="14"
                value={form.semester}
                onChange={updateField}
                placeholder="Contoh: 4"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Waktu Kuliah <span className="text-rose-600">*</span></label>
              <select
                className="input"
                name="waktuKuliah"
                value={form.waktuKuliah}
                onChange={updateField}
                required
              >
                <option value="">Pilih Waktu Kuliah</option>
                <option value="SIANG">SIANG</option>
                <option value="MALAM">MALAM</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">IPK Terakhir <span className="text-rose-600">*</span></label>
              <input
                className="input"
                name="ipk"
                value={form.ipk}
                onChange={updateField}
                placeholder="Contoh: 3.50"
                type="number"
                step="0.01"
                min="0"
                max="4"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Motivasi Bergabung <span className="text-rose-600">*</span></label>
            <textarea
              className="input min-h-32"
              name="motivasi"
              value={form.motivasi}
              onChange={updateField}
              placeholder="Tuliskan motivasi singkat Anda bergabung..."
              required
            />
          </div>

          <button className="button-primary mt-2" type="submit" disabled={loading}>
            {loading ? "Mengirim..." : "Kirim Pendaftaran"}
          </button>
        </form>
      </section>
    </main>
  );
}
