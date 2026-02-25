import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { REFRESH_TOKEN_SECRET } from "../../../config";
import { LoginDto } from "../validation/auth.dto";
import { AuthRepository } from "../repositories/auth.repository";
import { generateTokens } from "../utils/generateTokens";
import { blacklistToken, isTokenBlacklisted } from "../utils/tokenBlacklist";

export class AuthService {
  constructor(private authRepository: AuthRepository) {}

  async login(dto: LoginDto) {
    const user = await this.authRepository.findByEmail(dto.email);

    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    const { password, ...userWithoutPassword } = user;
    const tokens = generateTokens(user);

    return { user: userWithoutPassword, ...tokens };
  }

  async refreshToken(token: string) {
    if (await isTokenBlacklisted(token)) {
      throw new Error("Token has been revoked");
    }

    try {
      const decoded: any = jwt.verify(token, REFRESH_TOKEN_SECRET);
      const user = await this.authRepository.findByEmail(decoded.email);

      if (!user) {
        throw new Error("User not found");
      }

      // Blacklist the old refresh token (rotation)
      await blacklistToken(token);

      return generateTokens(user);
    } catch (error) {
      throw new Error("Invalid refresh token");
    }
  }

  async me(email: string) {
     const user = await this.authRepository.findByEmail(email);
     if (!user) return null;
     const { password, ...userWithoutPassword } = user;
     return userWithoutPassword;
  }

  async logout(accessToken: string, refreshToken?: string) {
    // Blacklist the access token (15m TTL to match access token expiry)
    await blacklistToken(accessToken, 15 * 60);

    // Also blacklist the refresh token if provided (7d TTL)
    if (refreshToken) {
      await blacklistToken(refreshToken);
    }

    return { message: "Logged out successfully" };
  }
}

