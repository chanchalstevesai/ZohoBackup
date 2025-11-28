import axios from "axios";
import { BaseURl } from "./NWconfig";
import axiosInstance from "../../Component/Interceptor";

export const memberActivity = async () => {
  try {
    const response = await axiosInstance.get(`${BaseURl}/subcontractor/member`);
    return response.data.members;
  } catch (error) {
    console.error("Error fetching member activity:", error);
    throw error;
  }
};
