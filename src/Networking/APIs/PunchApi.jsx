import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../Component/Interceptor";

export const PunchTime = createAsyncThunk(
  "punch/time",
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`subcontractor/punch`, data);
      return response.data;
    } catch (err) {
      console.error("API Error:", err);

      return rejectWithValue({
        status: err.response?.status,
        message: err.response?.data?.message || "Something went wrong",
      });
    }
  }
);

export const getPunchTime = createAsyncThunk(
  "punch/getPunchTime",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`subcontractor/punch`);
      return response.data;
    } catch (error) {
      console.error("❌ getPunchTime Error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
