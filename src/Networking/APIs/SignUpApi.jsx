import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../Component/Interceptor";

export const signupUser = createAsyncThunk(
  "signup/signupUser",
  async (userData, thunkAPI) => {
    try {
      const payload = { ...userData, role: "member" };

      const response = await axiosInstance.post("/subcontractor/member", payload);

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);
