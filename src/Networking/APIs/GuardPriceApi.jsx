import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { BaseURl, Guardprice, UpdateGuardPrice } from "./NWconfig";
import axiosInstance from "../../Component/Interceptor";

export const guardPriceList = createAsyncThunk(
  "get/guardPriceList",
  async (_, thunkAPI) => {
    try {
      const url = Guardprice;

      const response = await axiosInstance.get(url);

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateGuardPrice = createAsyncThunk(
  "updateGuardPrice",
  async (data, thunkAPI) => {
    try {
      const url = UpdateGuardPrice;

      const response = await axiosInstance.put(url, data);

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);
