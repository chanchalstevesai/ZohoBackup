import axios from "axios";
import { BaseURl } from "./NWconfig";
import axiosInstance from "../../Component/Interceptor";

export const resetPasswordRequest = async ({
  email,
  old_password,
  new_password,
}) => {
  try {
    const response = await axiosInstance.post("subcontractor/reset-password", {
      email,
      old_password,
      new_password,
    });

    return response.data;
  } catch (error) {
    console.error("Error resetting password:", error);
    throw error;
  }
};
