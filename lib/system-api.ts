const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

function resolveApiBaseCandidates(): string[] { 
  const candidates = new Set<string>([API_BASE_URL]); 
  if (typeof window !== "undefined") { 
    const host = window.location.hostname; 
    if (host) { 
      candidates.add(`http://${host}:8000`); 
    } 
    candidates.add("http://localhost:8000"); 
    candidates.add("http://127.0.0.1:8000"); 
  } 
  return Array.from(candidates); 
} 

async function fetchWithApiFallback(path: string, init?: RequestInit): Promise<Response> { 
  const candidates = resolveApiBaseCandidates(); 
  let lastError: Error | null = null; 
  for (const base of candidates) { 
    try { 
      return await fetch(`${base}${path}`, init); 
    } catch (err) { 
      lastError = err instanceof Error ? err : new Error("Network error"); 
    } 
  } 
  throw lastError ?? new Error("Unable to reach backend API"); 
}

function getAuthHeaders(): HeadersInit {
  if (typeof window === "undefined") {
    return {};
  }
  const token = localStorage.getItem("token");
  if (!token) {
    return {};
  }
  return { Authorization: `Bearer ${token}` };
}

async function parseOrThrow<T>(response: Response, fallback: string): Promise<T> {
  if (response.ok) {
    return response.json() as Promise<T>;
  }
  let detail = fallback;
  try {
    const data = await response.json();
    detail = data?.detail ?? fallback;
  } catch {
    // ignore parsing errors
  }
  throw new Error(detail);
}

export interface SystemInfo {
  name: string;
  api_prefix: string;
  help_sections: string[];
  features: Record<string, boolean>;
  timestamp: string;
}

export async function fetchSystemInfo(): Promise<SystemInfo> {
  const response = await fetchWithApiFallback(`/api/system/info`, {
    headers: getAuthHeaders(),
  });
  return parseOrThrow<SystemInfo>(response, "Unable to load system info");
}

export async function triggerSystemBackup(): Promise<{ success: boolean; backup_file: string }> {
  const response = await fetchWithApiFallback(`/api/system/backup`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  return parseOrThrow(response, "Unable to trigger backup");
}
