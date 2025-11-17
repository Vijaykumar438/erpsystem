// API Client with JWT authentication

// Get JWT token from localStorage
function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const storage = localStorage.getItem('wondersys-auth-storage');
    if (!storage) return null;
    
    const parsed = JSON.parse(storage);
    return parsed.state?.session?.token || null;
  } catch (error) {
    return null;
  }
}

// Fetch with authentication
export async function authenticatedFetch(url: string, options: RequestInit = {}) {
  const token = getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Add JWT token if available
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Merge with provided headers
  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  return fetch(url, {
    ...options,
    headers,
  });
}

// Helper methods
export const api = {
  get: (url: string) => authenticatedFetch(url, { method: 'GET' }),
  
  post: (url: string, body: any) => authenticatedFetch(url, {
    method: 'POST',
    body: JSON.stringify(body),
  }),
  
  put: (url: string, body: any) => authenticatedFetch(url, {
    method: 'PUT',
    body: JSON.stringify(body),
  }),
  
  delete: (url: string) => authenticatedFetch(url, { method: 'DELETE' }),
};

