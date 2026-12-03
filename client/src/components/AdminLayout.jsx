import AdminNav from "./AdminNav";

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen">
      <AdminNav />
      <main className="md:ml-64 min-h-screen overflow-y-auto">{children}</main>
    </div>
  );
}
