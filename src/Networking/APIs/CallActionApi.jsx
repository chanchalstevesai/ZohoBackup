import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { BaseURl } from "./NWconfig";
import axiosInstance from "../../Component/Interceptor";

const API_URL = `${BaseURl}/subcontractor/call-actions`;

export const addCallAction = createAsyncThunk(
  "callAction/add",
  async (payload, thunkAPI) => {
    try {
      const response = await axiosInstance.post(API_URL, payload);
      return response.data;
    } catch (error) {
      console.error("Add Call Action Error:", error);
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getCallActions = createAsyncThunk(
  "callAction/getByGuard",
  async (guardId, thunkAPI) => {
    try {
      const response = await axiosInstance.get(`${API_URL}/${guardId}`);
      return response.data;
    } catch (error) {
      console.error("Get Call Actions Error:", error);
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);
