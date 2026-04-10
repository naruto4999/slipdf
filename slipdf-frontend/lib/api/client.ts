import { API_BASE_URL } from "../constants";

type RequestOptions = RequestInit & {
  path: string;
};

export async function apiRequest<T>({ path, ...init }: RequestOptions): Promise<T> {
  // If the body is FormData, don't set Content-Type header to let browser set it with boundary
  const isFormData = init.body instanceof FormData;
  
  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(init.headers ?? {}),
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      // Future: add more granular error handling here
      throw new Error(`API request failed: ${response.status}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeoutId);
  }
}
