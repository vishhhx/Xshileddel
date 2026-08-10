import { getClient } from "../config";
import { RedisClientType } from "redis";
import { UserDetails } from "../types";
import { getUserById } from "../services/db";

export class RedisService {
  client: RedisClientType;
  constructor() {
    this.client = getClient();
  }
  async addUserSocket(userId: string, socketId: string) {
    try {
      await this.client.sAdd(`socket:${userId}`, socketId);
    } catch (error) {
      throw new Error(`Error adding socket for user ${userId}: ${error}`);
    }
  }
  async getUserSockets(userId: string): Promise<string[]> {
    try {
      return await this.client.sMembers(`socket:${userId}`);
    } catch (error) {
      throw new Error(`Error getting sockets for user ${userId}: ${error}`);
    }
  }
  async removeUserSocket(userId: string, socketId: string) {
    try {
      await this.client.sRem(`socket:${userId}`, socketId);
    } catch (error) {
      throw new Error(`Error removing socket for user ${userId}: ${error}`);
    }
  }
  async setRefreshToken(userId: string, refreshToken: string) {
    try {
      await this.client.del(`refreshToken:${userId}`);
      await this.client.set(`refreshToken:${userId}`, refreshToken);
    } catch (error) {
      throw new Error(
        `Error setting refresh token for user ${userId}: ${error}`
      );
    }
  }
  async getRefreshToken(userId: string): Promise<string | null> {
    try {
      return await this.client.get(`refreshToken:${userId}`);
    } catch (error) {
      throw new Error(
        `Error getting refresh token for user ${userId}: ${error}`
      );
    }
  }
  private defaultExpiration = 5000;

  async setUserDetails(
    userId: string,
    data: UserDetails,
    expirationSeconds = this.defaultExpiration
  ) {
    try {
      await this.client.set(`userDetails:${userId}`, JSON.stringify(data), {
        expiration: {
          type: "EX",
          value: this.defaultExpiration,
        },
      });
    } catch (error) {
      throw new Error(`Error setting user details for ${userId}: ${error}`);
    }
  }

  async DeleteUserDetails(userId: string) {
    try {
      await this.client.del(`userDetails:${userId}`);
    } catch (error) {
      throw new Error(`Error setting user details for ${userId}: ${error}`);
    }
  }
  async addReadMails(mailId: string): Promise<void> {
    try {
      const res = await this.client.get("readmails");
      const parsedMails: string[] = res ? JSON.parse(res) : [];

      if (!parsedMails.includes(mailId)) {
        parsedMails.push(mailId);
        await this.client.set("readmails", JSON.stringify(parsedMails));
      }
    } catch (error) {
      console.error("Error adding read mail:", error);
    }
  }

  async getMails(): Promise<string[]> {
    try {
      const res = await this.client.get("readmails");
      return res ? JSON.parse(res) : [];
    } catch (error) {
      console.error("Error fetching read mails:", error);
      return [];
    }
  }

  async clearMails(): Promise<void> {
    try {
      await this.client.del("readmails");
    } catch (error) {
      console.error("Error clearing read mails:", error);
    }
  }

  async getUserDetails(userId: string): Promise<UserDetails | null> {
    try {
      const user = `userDetails:${userId}`;

      const cached = await this.client.get(user);

      if (cached) {
        return JSON.parse(cached);
      }
      const userFromDb = await getUserById(userId);

      if (!userFromDb) return null;
      const userDetails: UserDetails = {
        userId: userFromDb.userId,
        name: userFromDb.name,
        email: userFromDb.email,
        avatarUrl: userFromDb.avatarUrl,
        services: userFromDb.services,
        gmail: userFromDb.gmail ?? {
          spamAction: {
            description: "casual workflow",
            type: "NONE",
          },
        },
      };
      console.log(userDetails);

      await this.setUserDetails(userId, userDetails);
      return userDetails;
    } catch (error) {
      throw new Error(`Error getting user details for ${userId}: ${error}`);
    }
  }
}
