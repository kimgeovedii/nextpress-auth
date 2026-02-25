import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions extends Omit<RequestInit, "method" | "body"> {
  method?: HttpMethod;
  body?: any;
}

export const apiFetch = async <T>(endpoint: string, options: RequestOptions = {}): Promise<T> => {
  const { method = "GET", body, headers, ...customConfig } = options;

  let accessToken = Cookies.get("accessToken");

  const config: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    ...customConfig,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const url = `${API_URL}${endpoint}`;
  let response = await fetch(url, config);

  // If Unauthorized (and we are not actively trying to login), attempt to refresh the token
  if (response.status === 401 && !url.includes('/auth/login')) {
    const refreshToken = Cookies.get("refreshToken");
    
    // If we have a refresh token, try to refresh
    if (refreshToken) {
      try {
        const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token: refreshToken }),
        });

        if (refreshResponse.ok) {
          const newTokens = await refreshResponse.json();
          // Safely set the new tokens
          Cookies.set("accessToken", newTokens.accessToken, { secure: true, sameSite: "strict", expires: 1 });
          Cookies.set("refreshToken", newTokens.refreshToken, { secure: true, sameSite: "strict", expires: 7 });

          // Retry the original request
          config.headers = {
            ...config.headers,
            Authorization: `Bearer ${newTokens.accessToken}`,
          };
          response = await fetch(url, config);
        } else {
          // Refresh failed, clear tokens and redirect
          throw new Error("Session expired");
        }
      } catch (error) {
        Cookies.remove("accessToken");
        Cookies.remove("refreshToken");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        throw new Error("Session expired. Please log in again.");
      }
    } else {
      // No refresh token available, clear and redirect
      Cookies.remove("accessToken");
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      throw new Error("Unauthorized");
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "An error occurred while fetching data.");
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
};
