import { createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import axiosInstance from "../../Component/Interceptor";
import { userDetail, Notes } from "./NWconfig";

export const GetuserList = createAsyncThunk(
  "get/GetuserList",
  async (params = {}, thunkAPI) => {
    try {
      const queryParams = {
        page: params.page || 1,
        status: params.status || "None",
      };

      if (params.search?.trim()) queryParams.name = params.search.trim();
      if (params.country?.trim()) queryParams.country = params.country.trim();
      if (params.state?.trim()) queryParams.state = params.state.trim();
      if (params.city?.trim()) queryParams.city = params.city.trim();

      const response = await axiosInstance.get("subcontractor/all-guards", {
        params: queryParams,
      });
      //console.log("errr");

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);



export const GetuserDetail = createAsyncThunk(
  "get/GetuserDetail",
  async ({ id }, thunkAPI) => {
    console.log("GetuserDetail")
    try {
      const response = await axiosInstance.get(`${userDetail}/${id}`);

      return response.data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const NotesDetailSubmit = createAsyncThunk(
  "get/NotesDetailSubmit",
  async (data, thunkAPI) => {
    try {
      const response = await axiosInstance.put(Notes, data);

      toast.success(response.data.message);
      return response.data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const GetCountryStateApi = createAsyncThunk(
  "get/countryStateList",
  async (params = {}, thunkAPI) => {
    try {
      // only include non-empty query parameters to avoid sending
      // country="" or state="" to the backend
      const query = { status: params.status };
      if (params.country) query.country = params.country;
      if (params.state) query.state = params.state;
      if (params.city) query.city = params.city; // support filtering/location by city

      // DEBUG: log the query object when running location fetch
      // eslint-disable-next-line no-console
      console.log("GetCountryStateApi query", query);
      const response = await axiosInstance.get("subcontractor/location", {
        params: query,
      });

      return response.data?.data || response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);
