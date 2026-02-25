export interface LoginPayload {
  email: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  nama: string;
  role: { id: string; name: string } | null;
  nik: string | null;
  jabatan: string | null;
  unit_kerja: string | null;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
}


export interface ApiError {
  message?: string;
  errors?: Record<string, string[]>;
}
