import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { BaseURl } from "./NWconfig";
import axiosInstance from "../../Component/Interceptor";

export const deleteMember = createAsyncThunk(
  "members/deleteMember",
  async (id, thunkAPI) => {
    try {
      const response = await axiosInstance.delete(
        `${BaseURl}/subcontractor/member/${id}`
      );

      if (response.status === 200 || response.status === 204) {
        return id;
      } else {
        return thunkAPI.rejectWithValue("Failed to delete member");
      }
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);
