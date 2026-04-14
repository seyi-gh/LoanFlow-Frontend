export interface AuthUser {
  token: string;
  role: "APPLICANT" | "ANALYST" | "ADMIN";
}

export function saveSession(data: AuthUser) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("role", data.role);
}

export function getRole(): string | null {
  return localStorage.getItem("role");
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
}

export function isLoggedIn(): boolean {
  return !!localStorage.getItem("token");
}