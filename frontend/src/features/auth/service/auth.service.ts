import { create } from "zustand";
import Cookies from "js-cookie";
import { authRepository } from "../repository/auth.repository";
import { LoginPayload, LoginResponse } from "../types";
import { AuthState } from "../types";

export const useAuthService = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isLoading: false,
  error: null,

  login: async (payload: LoginPayload) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authRepository.login(payload);

      // Persist auth tokens securely in cookies. `secure` only on production
      const cookieOptions: Cookies.CookieAttributes = {
        sameSite: "strict",
        expires: 1,
        ...(process.env.NODE_ENV === "production" ? { secure: true } : {}),
      };

      // include explicit path and debug output
      Cookies.set("accessToken", response.accessToken, {
        path: "/",
        ...cookieOptions,
      }); // 1 day
      Cookies.set("refreshToken", response.refreshToken, {
        path: "/",
        ...cookieOptions,
        expires: 7, // 7 days
      }); // 7 days

      console.debug(
        "set tokens",
        Cookies.get("accessToken"),
        Cookies.get("refreshToken"),
      );

      set({
        user: response.user,
        accessToken: response.accessToken,
        isLoading: false,
      });
    } catch (err: any) {
      set({
        error: err.message || "Login failed",
        isLoading: false,
      });
      throw err;
    }
  },

  fetchUser: async () => {
    // Check if user is logged in first
    const token = Cookies.get("accessToken");
    if (!token) return;

    set({ isLoading: true, error: null });
    try {
      const response = await authRepository.getMe();
      set({ user: response, isLoading: false });
    } catch (err: any) {
      set({
        error: err.message || "Failed to fetch user data",
        isLoading: false,
        user: null,
      });
      // Do not throw here to prevent blocking standard page loads,
      // the api fetch utility will handle redirecting if 401
    }
  },

  logout: () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    set({ user: null, accessToken: null, error: null });
  },
}));
