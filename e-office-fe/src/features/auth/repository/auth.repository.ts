import { LoginPayload, LoginResponse, User } from "../types";
import { apiFetch } from "@/utils/api";

export const authRepository = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    return apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: payload,
    });
  },

  async getMe(): Promise<User> {
    return apiFetch<User>("/auth/me", {
      method: "GET",
    });
  },
};
