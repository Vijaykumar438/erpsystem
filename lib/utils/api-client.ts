// API Client with JWT authentication

// Get JWT token from localStorage
function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const storage = localStorage.getItem('wondersys-auth-storage');
    if (!storage) {
      console.warn('[API Client] No auth storage found');
      return null;
    }
    
    const parsed = JSON.parse(storage);
    
    // Debug: Log the structure to help diagnose
    if (process.env.NODE_ENV === 'development') {
      console.log('[API Client] Storage structure:', {
        hasState: !!parsed.state,
        hasSession: !!parsed.state?.session,
        hasToken: !!parsed.state?.session?.token,
        fullStructure: parsed,
      });
    }
    
    // Try multiple possible paths for the token
    const token = parsed.state?.session?.token 
      || parsed.session?.token 
      || parsed.token
      || null;
    
    if (!token) {
      console.warn('[API Client] No token found in storage. Structure:', parsed);
      return null;
    }

    // Check if token is expired
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiresAt = payload.exp * 1000; // Convert to milliseconds
      const now = Date.now();
      
      if (now >= expiresAt) {
        console.warn('[API Client] Token expired');
        // Clear expired session
        localStorage.removeItem('wondersys-auth-storage');
        return null;
      }
    } catch (e) {
      console.error('[API Client] Error parsing token:', e);
      return null;
    }
    
    return token;
  } catch (error) {
    console.error('[API Client] Error getting token:', error);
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
  } else {
    console.warn(`[API Client] No token available for request to ${url}`);
  }

  // Merge with provided headers (don't override Authorization if already set)
  if (options.headers) {
    const providedHeaders = options.headers as Record<string, string>;
    Object.keys(providedHeaders).forEach(key => {
      if (key.toLowerCase() !== 'authorization' || !token) {
        headers[key] = providedHeaders[key];
      }
    });
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // If unauthorized, clear session
    if (response.status === 401) {
      console.warn('[API Client] Unauthorized response, clearing session');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('wondersys-auth-storage');
        // Redirect to login if not already there
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }

    return response;
  } catch (error) {
    console.error('[API Client] Fetch error:', error);
    throw error;
  }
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

