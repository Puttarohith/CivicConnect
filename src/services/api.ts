/// <reference types="vite/client" />
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

function getHeaders(isMultipart = false): HeadersInit {
  const token = localStorage.getItem("civicai_token");
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (!isMultipart) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

export async function apiRequest<T>(
  endpoint: string,
  options: {
    method?: string;
    body?: any;
    isMultipart?: boolean;
  } = {}
): Promise<T> {
  const { method = "GET", body, isMultipart = false } = options;
  const url = `${BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const config: RequestInit = {
    method,
    headers: getHeaders(isMultipart),
  };

  if (body) {
    config.body = isMultipart ? body : JSON.stringify(body);
  }

  const response = await fetch(url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || data.message || "API request failed");
  }

  return data as T;
}
