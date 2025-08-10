// Authentication service for MCP SaaS Platform
export interface AuthToken {
  userId: string;
  scopes: string[];
}

export class AuthService {
  private static readonly TOKEN_KEY = 'mcp_auth_token';
  private static readonly DEFAULT_TOKEN = 'u:demo|s:github,aws'; // Token de démonstration

  static getToken(): string {
    return localStorage.getItem(this.TOKEN_KEY) || this.DEFAULT_TOKEN;
  }

  static setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  static clearToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  static parseToken(token: string): AuthToken | null {
    try {
      const parts = token.split('|');
      const userPart = parts.find(p => p.startsWith('u:'));
      const scopesPart = parts.find(p => p.startsWith('s:'));
      
      if (!userPart || !scopesPart) return null;
      
      const userId = userPart.substring(2);
      const scopes = scopesPart.substring(2).split(',').filter(s => s);
      
      return { userId, scopes };
    } catch {
      return null;
    }
  }

  static isAuthenticated(): boolean {
    const token = this.getToken();
    return !!this.parseToken(token);
  }

  static getAuthHeaders(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.getToken()}`,
      'Content-Type': 'application/json',
    };
  }
}

// Fonction utilitaire pour les appels API authentifiés
export async function authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const headers = {
    ...AuthService.getAuthHeaders(),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Token invalide ou expiré
    AuthService.clearToken();
    throw new Error('Authentication required');
  }

  return response;
}
