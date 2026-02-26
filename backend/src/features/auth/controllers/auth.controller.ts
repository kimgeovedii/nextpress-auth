import { Response } from "express";
import { AuthService } from "../service/auth.service";
import { LoginSchema } from "../validation/auth.dto";
import { AuthRequest } from "../../../middleware/auth.middleware";
import { sendSuccess, sendError } from "../../../utils/apiResponse";

export class AuthController {
  constructor(private authService: AuthService) {}

  login = async (req: AuthRequest, res: Response) => {
    try {
      const result = LoginSchema.safeParse(req.body);
      if (!result.success) {
        return sendError(res, "Validation failed", 400, result.error.flatten());
      }

      const data = await this.authService.login(result.data);
      return sendSuccess(res, data, "Login successful");
    } catch (error: any) {
      if (error.message === "Invalid credentials") {
        return sendError(res, "Invalid credentials", 401);
      }
      console.error(error);
      return sendError(res, "Internal server error");
    }
  }

  refreshToken = async (req: AuthRequest, res: Response) => {
    const { token } = req.body;
    if (!token) return sendError(res, "Refresh token required", 400);

    try {
      const tokens = await this.authService.refreshToken(token);
      return sendSuccess(res, tokens, "Token refreshed");
    } catch (error: any) {
      return sendError(res, error.message || "Invalid refresh token", 401);
    }
  }

  me = async (req: AuthRequest, res: Response) => {
    try {
      if (!req.user || !req.user.email) return sendError(res, "Unauthorized", 401);
      const user = await this.authService.me(req.user.email);
      if (!user) return sendError(res, "User not found", 404);
      return sendSuccess(res, user);
    } catch (error) {
      return sendError(res, "Internal server error");
    }
  }

  logout = async (req: AuthRequest, res: Response) => {
    try {
      const accessToken = req.headers.authorization?.split(" ")[1] || "";
      const { refreshToken } = req.body;
      const result = await this.authService.logout(accessToken, refreshToken);
      return sendSuccess(res, null, result.message);
    } catch (error) {
      return sendError(res, "Internal server error");
    }
  }
}

