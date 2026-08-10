// src/services/AuthServices.ts
import { axiosInstance } from "@/utils";

export const AuthServices = {
  googleOauthInit: async () => {
    try {
      const response = await axiosInstance.get("/auth/google");
      return response.data;
    } catch (error) {
      console.error("Error in AuthServices.googleOauthInit:", error);
      throw error;
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout", {}, { withCredentials: true });
    } catch (error) {
      console.error("Error in AuthServices.logout:", error);
      throw error;
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await axiosInstance.get("/auth/me", {
        withCredentials: true,
      });
      return response.data.data;
    } catch (error) {
      console.error("Error in AuthServices.getCurrentUser:", error);
      throw error;
    }
  },
  gmailConnect: async () => {
    try {
         const response= await axiosInstance.get("/connect/google/init-connect?service=gmail");
      return response.data.data;
    } catch (error) {
      console.error("Error in AuthServices.getCurrentUser:", error);
      throw error;
    }
  },

};
