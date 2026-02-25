
import { Request, Response } from "express";
import { UserSyncService } from "./user-sync.service";

export class UserSyncController {
  private userSyncService: UserSyncService;

  constructor() {
    this.userSyncService = new UserSyncService();
  }

  sync = async (req: Request, res: Response) => {
    try {
      const result = await this.userSyncService.syncUsers();
      return res.status(200).json({ 
        message: "User sync completed successfully", 
        data: result 
      });
    } catch (error: any) {
      console.error(error);
      return res.status(500).json({ message: "Failed to sync users", error: error.message });
    }
  }
}
