import { useRouter } from "next/navigation";
import { useAuthService } from "../service/auth.service";
import { LoginPayload } from "../types";
import { useFormik } from "formik";
import { loginValidationSchema } from "../validations/auth.validation";

export const useLogin = () => {
  const router = useRouter();
  const { login, isLoading, error } = useAuthService();

  const handleLogin = async (payload: LoginPayload) => {
    try {
      await login(payload);
      router.push("/dashboard");
    } catch (err) {
      // Error is caught by the store and exposed as `error` state.
      // Do nothing extra here unless you want local handling.
    }
  };

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: loginValidationSchema,
    onSubmit: async (values) => {
      await handleLogin(values);
    },
  });

  return {
    formik,
    error,
    isLoading,
  };
};
