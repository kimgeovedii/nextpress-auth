import { useEffect } from "react";
import { useAuthService } from "../service/auth.service";

export const useUser = () => {
  const { user, fetchUser, isLoading, error } = useAuthService();

  useEffect(() => {
    // If we don't have user data yet, and we aren't currently loading it, fetch it.
    if (!user && !isLoading) {
      fetchUser();
    }
  }, [user, fetchUser, isLoading]);

  return {
    user,
    isLoading,
    error,
  };
};
