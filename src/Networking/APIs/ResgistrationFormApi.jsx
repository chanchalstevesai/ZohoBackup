import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { BaseURl, submitRegistration } from "./NWconfig";
import axiosInstance from "../../Component/Interceptor";

export const submitForm = createAsyncThunk(
  "form/submitForm",
  async (post, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(submitRegistration, post);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
