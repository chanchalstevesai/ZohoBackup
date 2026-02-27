import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { BaseURl, Login } from "./NWconfig";
import { toast } from "react-toastify";
import { Toast } from "bootstrap";
import axiosInstance from "../../Component/Interceptor";

export const LoginSubmit = createAsyncThunk(
  "auth/LoginSubmit",
  async (credentials, thunkAPI) => {
    try {
      const url = `${BaseURl}/${Login}`;

      const response = await axiosInstance.post(url, credentials);

      if (response.status === 200) {
        const token = response.data?.access_token;

        if (token) {
          localStorage.setItem("token", token);
          localStorage.setItem("role", response.data.role);

          toast.success(response.data.message);
          return response.data;
        } else {
          return thunkAPI.rejectWithValue("Token not found in response");
        }
      }
    } catch (error) {
      // don't show a toast here; let the interceptor (or calling component) handle it
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);
