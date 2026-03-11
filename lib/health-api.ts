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

export interface HealthStatus {
  status: string;
}

export interface HealthLiveStatus {
  status: string;
  timestamp: string;
}

export interface HealthReadyStatus {
  status: string;
  timestamp: string;
  database: {
    ok: boolean;
    schema_ok: boolean;
    missing_tables: string[];
    missing_columns: Record<string, string[]>;
    error: string | null;
  };
  smtp: {
    configured: boolean;
    host: string | null;
    port: number;
    from_email: string | null;
    use_tls: boolean;
    use_ssl: boolean;
  };
}

export async function fetchHealth(): Promise<HealthStatus> {
  const response = await fetchWithApiFallback(`/api/health`);
  if (!response.ok) {
    throw new Error("Unable to reach backend");
  }
  return response.json() as Promise<HealthStatus>;
}

export async function fetchHealthLive(): Promise<HealthLiveStatus> {
  const response = await fetchWithApiFallback(`/api/health/live`);
  if (!response.ok) {
    throw new Error("Unable to verify liveness");
  }
  return response.json() as Promise<HealthLiveStatus>;
}

export async function fetchHealthReady(): Promise<HealthReadyStatus> {
  const response = await fetchWithApiFallback(`/api/health/ready`);
  const payload = await response.json();
  if (!response.ok) {
    if (payload && typeof payload === "object" && typeof payload.status === "string") {
      return payload as HealthReadyStatus;
    }
    throw new Error("Backend readiness check failed");
  }
  return payload as HealthReadyStatus;
}
