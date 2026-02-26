import { LoginPayload, LoginResponse, User } from "../types";
import { apiFetch } from "@/utils/api";

export const authRepository = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    // new apiFetch signature: (endpoint, method, body?)
    return apiFetch<LoginResponse>("/auth/login", "post", payload);
  },

  async getMe(): Promise<User> {
    return apiFetch<User>("/auth/me", "get");
  },
};
