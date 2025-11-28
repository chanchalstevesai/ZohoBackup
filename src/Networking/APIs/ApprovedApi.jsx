import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import {
  Approved_Decline_list,
  Approvedsubmit,
  BaseURl,
  Delete_Not_Aprroved,
} from "./NWconfig";
import axiosInstance from "../../Component/Interceptor";

export const ApprovedSubmitApi = createAsyncThunk(
  "form/ApprovedSubmit",
  async (post, { rejectWithValue }) => {
    try {
      const url = Approvedsubmit;

      const response = await axiosInstance.post(url, post);

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const ApprovedList = createAsyncThunk(
  "get/ApprovedList",
  async ({ params }, thunkAPI) => {
    try {
      const response = await axiosInstance.get(Approved_Decline_list, {
        params,
      });

      return {
        data: response.data,
        pagination: response.data.meta || {},
      };
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const DeleteUserApi = createAsyncThunk(
  "DeleteUserApi",
  async (id, thunkAPI) => {
    try {
      const response = await axiosInstance.delete(
        `${BaseURl}/${Delete_Not_Aprroved}/${id}`
      );

      if (response.status === 200) {
        return response.data.data;
      } else {
        return thunkAPI.rejectWithValue("Unexpected response status");
      }
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);
