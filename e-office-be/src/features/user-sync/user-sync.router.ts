
import { Router } from "express";
import { UserSyncController } from "./user-sync.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

class UserSyncRouter {
  public router: Router;
  private controller: UserSyncController;

  constructor() {
    this.router = Router();
    this.controller = new UserSyncController();
    this.registerRoutes();
  }

  private registerRoutes() {
    // Protected endpoint, maybe restrict to ADMIN only later
    this.router.post("/sync", authMiddleware, this.controller.sync);
  }
}

export default new UserSyncRouter().router;
