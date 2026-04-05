export interface JwtPayload {
  id: number;
  role: 'viewer' | 'analyst' | 'admin';
}

// User type without password for safe API responses
export interface SafeUser {
  id: number;
  name: string;
  email: string;
  role: 'viewer' | 'analyst' | 'admin';
  status: 'active' | 'inactive';
  createdAt: string;
}
