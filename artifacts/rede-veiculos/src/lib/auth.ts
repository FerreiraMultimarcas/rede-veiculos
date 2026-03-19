import { Profile } from "@workspace/api-client-react";

export const getAuthToken = () => localStorage.getItem("rv_token");
export const getAuthProfile = (): Profile | null => {
  const data = localStorage.getItem("rv_profile");
  return data ? JSON.parse(data) : null;
};

export const setAuth = (token: string, profile: Profile) => {
  localStorage.setItem("rv_token", token);
  localStorage.setItem("rv_profile", JSON.stringify(profile));
};

export const clearAuth = () => {
  localStorage.removeItem("rv_token");
  localStorage.removeItem("rv_profile");
};

export const getAuthHeaders = (): RequestInit => {
  const token = getAuthToken();
  if (!token) return {};
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};

export const apiAuthLogin = async (data: { email: string; password: string }) => {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Credenciais inválidas");
  return json as { token: string; profile: Profile };
};

export const apiAuthSignup = async (data: { full_name: string; email: string; password: string; phone?: string; whatsapp?: string; city?: string; state?: string }) => {
  const res = await fetch("/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Erro ao criar conta");
  return json as { token: string; profile: Profile };
};
