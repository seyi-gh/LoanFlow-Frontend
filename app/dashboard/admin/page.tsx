"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { isLoggedIn, getRole } from "@/lib/auth";
import Navbar from "@/app/layout/Navbar";

interface User {
  id: number;
  email: string;
  role: string;
  createdAt: string;
}

interface Stats {
  total: number;
  pendientes: number;
  aprobadas: number;
  rechazadas: number;
  montoPromedio: number;
}

const roles = ["APPLICANT", "ANALYST", "ADMIN"];

const roleLabel: Record<string, string> = {
  APPLICANT: "Solicitante",
  ANALYST:   "Analista",
  ADMIN:     "Admin",
};

const roleStyle: Record<string, string> = {
  APPLICANT: "bg-blue-100 text-blue-700",
  ANALYST:   "bg-purple-100 text-purple-700",
  ADMIN:     "bg-orange-100 text-orange-700",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [changing, setChanging] = useState<number | null>(null);

  useEffect(() => {
    if (!isLoggedIn() || getRole() !== "ADMIN") {
      router.push("/login");
      return;
    }
    fetchData();
  }, [router]);

  async function fetchData() {
    try {
      const [usersRes, statsRes] = await Promise.all([
        api.get("/api/admin/users"),
        api.get("/api/admin/stats"),
      ]);
      setUsers(usersRes.data);
      setStats(statsRes.data);
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(userId: number, newRole: string) {
    setChanging(userId);
    try {
      const { data } = await api.patch(`/api/admin/users/${userId}/role`, {
        role: newRole,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: data.role } : u))
      );
    } catch {
      alert("Error al cambiar el rol.");
    } finally {
      setChanging(null);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Panel de administración</h2>
          <p className="text-sm text-gray-500 mt-1">Gestión de usuarios y estadísticas del sistema</p>
        </div>

        {loading ? (
          <p className="text-gray-500 text-sm">Cargando...</p>
        ) : (
          <>
            {stats && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                {[
                  { label: "Total solicitudes", value: stats.total, color: "text-gray-900" },
                  { label: "Pendientes",         value: stats.pendientes, color: "text-yellow-600" },
                  { label: "Aprobadas",          value: stats.aprobadas, color: "text-green-600" },
                  { label: "Rechazadas",         value: stats.rechazadas, color: "text-red-600" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
                    <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
                    <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                  </div>
                ))}
              </div>
            )}

            {stats && (
              <div className="bg-white rounded-xl border border-gray-200 p-4 mb-8 flex items-center justify-between">
                <p className="text-sm text-gray-500">Monto promedio solicitado</p>
                <p className="text-lg font-bold text-gray-900">
                  ${stats.montoPromedio.toLocaleString("es-ES", { minimumFractionDigits: 2 })}
                </p>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h3 className="text-base font-semibold text-gray-800">
                  Usuarios ({users.length})
                </h3>
              </div>
              <div className="divide-y divide-gray-100">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleStyle[user.role]}`}>
                          {roleLabel[user.role]}
                        </span>
                        <span className="text-xs text-gray-400">
                          Desde {new Date(user.createdAt).toLocaleDateString("es-ES")}
                        </span>
                      </div>
                    </div>
                    <select
                      value={user.role}
                      disabled={changing === user.id}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className="text-sm text-gray-900 bg-white border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                      {roles.map((r) => (
                        <option key={r} value={r}>{roleLabel[r]}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}