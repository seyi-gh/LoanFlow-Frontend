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

interface Attachment {
  id: number;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedBy: string;
  createdAt: string;
}

export default function AnalystDashboard() {
  const router = useRouter();
  const [loans, setLoans] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [loadError, setLoadError] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<Record<number, File | null>>({});
  const [uploading, setUploading] = useState<number | null>(null);
  const [attachmentsByLoan, setAttachmentsByLoan] = useState<Record<number, Attachment[]>>({});

  useEffect(() => {
    if (!isLoggedIn() || getRole() !== "ANALYST") {
      router.push("/login");
      return;
    }
    fetchPending();
  }, [router]);

  async function fetchPending() {
    try {
      setLoadError("");
      const { data } = await api.get("/api/applications/pending");
      setLoans(data);
    } catch {
      setLoadError(
        "No se pudieron cargar las solicitudes. Revisa conexión, sesión o configuración del backend (CORS)."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleReview(id: number, decision: "APPROVE" | "REJECT") {
    setReviewing(id);
    try {
      await api.post(`/api/applications/${id}/review`, {
        decision,
        notes: notes[id] ?? "",
      });
      setLoans((prev) => prev.filter((l) => l.id !== id));
    } catch {
      alert("Error al procesar la revisión.");
    } finally {
      setReviewing(null);
    }
  }

  async function loadAttachments(loanId: number) {
    try {
      const { data } = await api.get(`/api/applications/${loanId}/attachments`);
      setAttachmentsByLoan((prev) => ({ ...prev, [loanId]: data }));
    } catch {
      alert("No se pudieron cargar los archivos adjuntos.");
    }
  }

  async function handleUpload(loanId: number) {
    const file = selectedFiles[loanId];
    if (!file) {
      alert("Selecciona un archivo primero.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploading(loanId);
    try {
      await api.post(`/api/applications/${loanId}/attachments`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSelectedFiles((prev) => ({ ...prev, [loanId]: null }));
      await loadAttachments(loanId);
    } catch {
      alert("No se pudo subir el archivo. Solo se permite PDF/PNG/JPG hasta 5MB.");
    } finally {
      setUploading(null);
    }
  }

  async function handleDownload(attachmentId: number, fileName: string) {
    try {
      const response = await api.get(`/api/attachments/${attachmentId}/download`, {
        responseType: "blob",
      });
      const blobUrl = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      alert("No se pudo descargar el archivo.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Solicitudes pendientes</h2>
          <p className="text-sm text-gray-500 mt-1">
            {loans.length} solicitud{loans.length !== 1 ? "es" : ""} esperando revisión
          </p>
        </div>

        {loading ? (
          <p className="text-gray-500 text-sm">Cargando...</p>
        ) : loadError ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            {loadError}
          </div>
        ) : loans.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <p className="text-gray-400 text-sm">No hay solicitudes pendientes.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {loans.map((loan) => (
              <div key={loan.id} className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-bold text-gray-900">
                        ${loan.amount.toLocaleString()}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        loan.riskScore >= 70
                          ? "bg-red-100 text-red-700"
                          : loan.riskScore >= 40
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-green-100 text-green-700"
                      }`}>
                        Riesgo {loan.riskScore}/100
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      {loan.purpose} · {loan.employmentMonths} meses de empleo
                    </p>
                    <p className="text-sm text-gray-500">
                      Ingreso mensual: ${loan.monthlyIncome.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Solicitud #{loan.id} · {new Date(loan.createdAt).toLocaleDateString("es-ES")}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <div className="text-right">
                      <p className="text-xs text-gray-400 mb-1">Ratio deuda/ingreso anual</p>
                      <p className="text-sm font-semibold text-gray-700">
                        {((loan.amount / (loan.monthlyIncome * 12)) * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notas de revisión (opcional)
                  </label>
                  <textarea
                    value={notes[loan.id] ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [loan.id]: e.target.value }))
                    }
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Escribe tus observaciones..."
                  />
                </div>

                <div className="mb-4 border border-gray-200 rounded-xl p-3 bg-gray-50">
                  <p className="text-sm font-medium text-gray-700 mb-2">Adjuntar documento</p>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <input
                      type="file"
                      accept=".pdf,image/png,image/jpeg"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setSelectedFiles((prev) => ({ ...prev, [loan.id]: file }));
                      }}
                      className="text-sm"
                    />
                    <button
                      onClick={() => handleUpload(loan.id)}
                      disabled={uploading === loan.id}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                    >
                      {uploading === loan.id ? "Subiendo..." : "Subir"}
                    </button>
                    <button
                      onClick={() => loadAttachments(loan.id)}
                      className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-100"
                    >
                      Ver adjuntos
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Formatos permitidos: PDF, PNG, JPG. Maximo 5MB.</p>

                  {(attachmentsByLoan[loan.id] ?? []).length > 0 && (
                    <div className="mt-3 space-y-2">
                      {(attachmentsByLoan[loan.id] ?? []).map((att) => (
                        <div key={att.id} className="flex items-center justify-between text-sm bg-white rounded-lg border border-gray-200 px-3 py-2">
                          <div className="min-w-0">
                            <p className="text-gray-800 truncate">{att.fileName}</p>
                            <p className="text-xs text-gray-500">
                              {(att.sizeBytes / 1024).toFixed(1)} KB · {new Date(att.createdAt).toLocaleString("es-ES")}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDownload(att.id, att.fileName)}
                            className="text-blue-600 hover:underline text-sm"
                          >
                            Descargar
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleReview(loan.id, "APPROVE")}
                    disabled={reviewing === loan.id}
                    className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                  >
                    {reviewing === loan.id ? "Procesando..." : "Aprobar"}
                  </button>
                  <button
                    onClick={() => handleReview(loan.id, "REJECT")}
                    disabled={reviewing === loan.id}
                    className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
                  >
                    {reviewing === loan.id ? "Procesando..." : "Rechazar"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}