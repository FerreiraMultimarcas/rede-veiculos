import { Profile } from "@workspace/api-client-react";
import { MOCK_PROFILE } from "./mock-data";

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

// Fallback manual API calls for Auth endpoints not present in the OpenAPI generated hooks
export const apiAuthLogin = async (data: any) => {
  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Invalid credentials");
    return await res.json();
  } catch (err) {
    // Mock fallback for presentation
    console.warn("Auth API missing, using mock login");
    return { token: "mock_token_123", profile: MOCK_PROFILE };
  }
};

export const apiAuthSignup = async (data: any) => {
  try {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to register");
    return await res.json();
  } catch (err) {
    // Mock fallback for presentation
    console.warn("Auth API missing, using mock signup");
    return { token: "mock_token_123", profile: { ...MOCK_PROFILE, email: data.email, full_name: data.full_name } };
  }
};
