import { createAsyncThunk } from "@reduxjs/toolkit";
import { GuardSwiftWorkView, updateGuardSwiftWorkEndPoint } from "./NWconfig";
import axiosInstance from "../../Component/Interceptor";

export const guardSwiftWorkList = createAsyncThunk(
  "guardSwiftWorkList",
  async (id, thunkAPI) => {
    try {
      const response = await axiosInstance.get(GuardSwiftWorkView, {
        params: { id },
      });

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateGuardSwiftWork = createAsyncThunk(
  "updateGuardSwiftWork",
  async (data, thunkAPI) => {
    try {
      const url = updateGuardSwiftWorkEndPoint;

      const response = await axiosInstance.patch(url, data);

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);
