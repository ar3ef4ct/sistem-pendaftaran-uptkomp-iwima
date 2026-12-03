import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../lib/api";
import AdminLayout from "../../../components/AdminLayout";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/applicants");
      const data = response.data.data;

      const total = data.length;
      const pending = data.filter(
        (item) => item.applicant?.status === "pending",
      ).length;
      const accepted = data.filter(
        (item) => item.applicant?.status === "accepted",
      ).length;
      const rejected = data.filter(
        (item) => item.applicant?.status === "rejected",
      ).length;

      setStats({ total, pending, accepted, rejected });
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memload statistik");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const chartData = [
    {
      key: "pending",
      label: "Pending",
      value: stats.pending,
      color: "bg-amber-500",
    },
    {
      key: "accepted",
      label: "Diterima",
      value: stats.accepted,
      color: "bg-emerald-500",
    },
    {
      key: "rejected",
      label: "Ditolak",
      value: stats.rejected,
      color: "bg-rose-500",
    },
  ];

  const maxValue = Math.max(...chartData.map((item) => item.value), 1);

  return (
    <AdminLayout>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-ink dark:text-sand">Dashboard Admin</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Selamat datang di panel administrasi
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-600">
            {error}
          </div>
        )}

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {/* Total Pendaftar */}
          <div className="panel p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Total Pendaftar
                </p>
                <p className="mt-2 text-3xl font-black text-ink dark:text-sand">
                  {loading ? "-" : stats.total}
                </p>
              </div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10.5 1.5H5.75A2.75 2.75 0 003 4.25v11.5A2.75 2.75 0 005.75 18.5h8.5a2.75 2.75 0 002.75-2.75V6.5m-11-5v3.5m7-3.5v3.5m-8.75 2h11.5" />
                </svg>
              </div>
            </div>
          </div>

          {/* Pending */}
          <div className="panel p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Pending</p>
                <p className="mt-2 text-3xl font-black text-amber-600">
                  {loading ? "-" : stats.pending}
                </p>
              </div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm.707-11.414a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L7.828 10l2.879-2.879z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Accepted */}
          <div className="panel p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Diterima</p>
                <p className="mt-2 text-3xl font-black text-emerald-600">
                  {loading ? "-" : stats.accepted}
                </p>
              </div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Rejected */}
          <div className="panel p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Ditolak</p>
                <p className="mt-2 text-3xl font-black text-rose-600">
                  {loading ? "-" : stats.rejected}
                </p>
              </div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <section className="panel p-6 sm:p-8 mb-8">
          <h2 className="text-lg font-bold text-ink dark:text-sand mb-4">Aksi Cepat</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link to="/pendaftaran/admin/applicants" className="button-primary text-center">
              Lihat Daftar Pendaftar
            </Link>
            <Link
              to="/pendaftaran/admin/announcements"
              className="button-primary text-center"
            >
              Post Pengumuman
            </Link>
            <button
              onClick={loadStats}
              className="button-secondary"
              disabled={loading}
            >
              {loading ? "Refresh..." : "Refresh Data"}
            </button>
          </div>
        </section>

        {/* Chart Statistik */}
        <section className="panel p-6 sm:p-8">
          <h2 className="text-lg font-bold text-ink dark:text-sand mb-4">Grafik Statistik</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 sm:p-5">
              <p className="mb-4 text-sm font-semibold text-slate-700">
                Distribusi Status
              </p>
              <div className="space-y-4">
                {chartData.map((item) => {
                  const percentage =
                    stats.total > 0
                      ? Math.round((item.value / stats.total) * 100)
                      : 0;

                  return (
                    <div key={item.key}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">
                          {item.label}
                        </span>
                        <span className="text-slate-500">
                          {item.value} ({percentage}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 sm:p-5">
              <p className="mb-4 text-sm font-semibold text-slate-700">
                Perbandingan Jumlah
              </p>
              <div className="flex h-56 items-end gap-4">
                {chartData.map((item) => {
                  const barHeight = Math.max(
                    Math.round((item.value / maxValue) * 100),
                    item.value > 0 ? 10 : 0,
                  );

                  return (
                    <div
                      key={item.key}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <div className="text-xs font-semibold text-slate-500">
                        {item.value}
                      </div>
                      <div className="flex h-44 w-full items-end rounded-xl bg-slate-50 p-2">
                        <div
                          className={`w-full rounded-lg transition-all duration-500 ${item.color}`}
                          style={{ height: `${barHeight}%` }}
                        />
                      </div>
                      <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {item.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>
    </AdminLayout>
  );
}
