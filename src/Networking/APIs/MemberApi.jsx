import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { BaseURl } from "./NWconfig";
import axiosInstance from "../../Component/Interceptor";

export const getMembers = createAsyncThunk(
  "members/getMembers",
  async (_, thunkAPI) => {
    try {
      const response = await axiosInstance.get(`${BaseURl}/subcontractor/member`);
      return response.data.members;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);
