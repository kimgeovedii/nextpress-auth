import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { AuthService } from "../service/auth.service";
import { AuthRepository } from "../repositories/auth.repository";
import { authMiddleware } from "../../../middleware/auth.middleware";
import { loginRateLimiter } from "../../../middleware/rate-limiter.middleware";
import rateLimit from "express-rate-limit";

// Separate rate limiter for refresh endpoint
const refreshRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many refresh attempts. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

class AuthRouter {
  public router: Router;
  private authController: AuthController;

  constructor() {
    this.router = Router();
    
    // Dependency Injection
    const authRepository = new AuthRepository();
    const authService = new AuthService(authRepository);
    this.authController = new AuthController(authService);

    this.registerRoutes();
  }

  private registerRoutes() {
    this.router.post("/login", loginRateLimiter, this.authController.login);
    this.router.post("/refresh", refreshRateLimiter, this.authController.refreshToken);
    this.router.post("/logout", authMiddleware, this.authController.logout);
    this.router.get("/me", authMiddleware, this.authController.me);
  }
}

export default new AuthRouter().router;

