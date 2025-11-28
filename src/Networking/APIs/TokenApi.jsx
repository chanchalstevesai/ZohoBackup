import axios from "axios";
import { BaseURl } from "./NWconfig";
import axiosInstance from "../../Component/Interceptor";

export const getTokenData = async () => {
  try {
    const response = await axiosInstance.get("/subcontractor/zoho-key");
    return response.data;
  } catch (error) {
    console.error("Error fetching token data:", error);
    throw error;
  }
};

export const generateTokenData = async ({
  clientId,
  clientSecret,
  authorizationCode,
}) => {
  try {
    const payload = {
      client_id: clientId,
      client_secret: clientSecret,
      authorization_code: authorizationCode,
    };

    const response = await axiosInstance.post("/subcontractor/generate-token", payload);

    return response.data;
  } catch (error) {
    console.error("Error generating token:", error.response || error);
    throw error;
  }
};

export const CheckToken = async () => {
  try {
    const response = await axiosInstance.get("/subcontractor/check-token");
    return response.data;
  } catch (error) {
    console.error("Error checking token:", error);
    throw error;
  }
};
