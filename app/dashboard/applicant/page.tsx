"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { isLoggedIn, getRole } from "@/lib/auth";
import Navbar from "@/app/layout/Navbar";

interface LoanApplication {
  id: number;
  amount: number;
  monthlyIncome: number;
  employmentMonths: number;
  purpose: string;
  riskScore: number;
  status: string;
  createdAt: string;
}

const statusStyle: Record<string, string> = {
  PENDING:       "bg-yellow-100 text-yellow-700",
  AUTO_APPROVED: "bg-green-100 text-green-700",
  AUTO_REJECTED: "bg-red-100 text-red-700",
  APPROVED:      "bg-green-100 text-green-700",
  REJECTED:      "bg-red-100 text-red-700",
};

const statusLabel: Record<string, string> = {
  PENDING:       "Pendiente",
  AUTO_APPROVED: "Aprobado automático",
  AUTO_REJECTED: "Rechazado automático",
  APPROVED:      "Aprobado",
  REJECTED:      "Rechazado",
};

const purposes = ["EDUCACION", "VIVIENDA", "NEGOCIO", "OTRO"];

export default function ApplicantDashboard() {
  const router = useRouter();
  const [loans, setLoans] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    amount: "",
    monthlyIncome: "",
    employmentMonths: "",
    purpose: "EDUCACION",
  });

  useEffect(() => {
    if (!isLoggedIn() || getRole() !== "APPLICANT") {
      router.push("/login");
      return;
    }
    fetchLoans();
  }, [router]);

  async function fetchLoans() {
    try {
      const { data } = await api.get("/api/applications/my");
      setLoans(data);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/api/applications", {
        amount: parseFloat(form.amount),
        monthlyIncome: parseFloat(form.monthlyIncome),
        employmentMonths: parseInt(form.employmentMonths),
        purpose: form.purpose,
      });
      setShowForm(false);
      setForm({ amount: "", monthlyIncome: "", employmentMonths: "", purpose: "EDUCACION" });
      fetchLoans();
    } catch {
      setError("No se pudo enviar la solicitud. Verifica los datos.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Mis solicitudes</h2>
            <p className="text-sm text-gray-500 mt-1">
              {loans.length} solicitud{loans.length !== 1 ? "es" : ""} registrada{loans.length !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            {showForm ? "Cancelar" : "+ Nueva solicitud"}
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Nueva solicitud de préstamo</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monto solicitado ($)</label>
                <input
                  type="number"
                  min="1"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="5000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ingreso mensual ($)</label>
                <input
                  type="number"
                  min="1"
                  value={form.monthlyIncome}
                  onChange={(e) => setForm({ ...form, monthlyIncome: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="1000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meses de empleo</label>
                <input
                  type="number"
                  min="0"
                  value={form.employmentMonths}
                  onChange={(e) => setForm({ ...form, employmentMonths: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="18"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Propósito</label>
                <select
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {purposes.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              {error && (
                <p className="col-span-2 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}

              <div className="col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {submitting ? "Enviando..." : "Enviar solicitud"}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <p className="text-gray-500 text-sm">Cargando solicitudes...</p>
        ) : loans.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <p className="text-gray-400 text-sm">No tienes solicitudes aún.</p>
            <p className="text-gray-400 text-sm mt-1">Crea tu primera solicitud arriba.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {loans.map((loan) => (
              <div key={loan.id} className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900">${loan.amount.toLocaleString()}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusStyle[loan.status]}`}>
                      {statusLabel[loan.status]}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {loan.purpose} · {loan.employmentMonths} meses de empleo · Ingreso ${loan.monthlyIncome.toLocaleString()}/mes
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-medium text-gray-700">
                    Riesgo: <span className={loan.riskScore >= 70 ? "text-red-600" : loan.riskScore >= 40 ? "text-yellow-600" : "text-green-600"}>
                      {loan.riskScore}/100
                    </span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(loan.createdAt).toLocaleDateString("es-ES")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}