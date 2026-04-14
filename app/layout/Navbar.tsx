"use client";
import { useRouter } from "next/navigation";
import { clearSession, getRole } from "@/lib/auth";

const roleLabel: Record<string, string> = {
  APPLICANT: "Solicitante",
  ANALYST: "Analista",
  ADMIN: "Administrador",
};

export default function Navbar() {
  const router = useRouter();
  const role = typeof window !== "undefined" ? getRole() ?? "" : "";

  function logout() {
    clearSession();
    router.push("/login");
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-lg font-bold text-gray-900">LoanFlow</span>
        <span
          suppressHydrationWarning
          className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium"
        >
          {roleLabel[role] ?? role}
        </span>
      </div>
      <button
        onClick={logout}
        className="text-sm text-gray-500 hover:text-gray-800 transition-colors"
      >
        Cerrar sesión
      </button>
    </nav>
  );
}