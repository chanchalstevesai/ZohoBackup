import { createSlice } from "@reduxjs/toolkit";
import { ApprovedList, ApprovedSubmitApi } from "../APIs/ApprovedApi";

const ApprovedSlice = createSlice({
  name: "ApprovedSlice",
  initialState: {
    loading: false,
    ApprovedData: null,
    Approvedlist: "",
    error: null,
  },
  extraReducers: (builder) => {
    builder.addCase(ApprovedSubmitApi.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(ApprovedSubmitApi.fulfilled, (state, action) => {
      state.loading = false;
      state.ApprovedData = action.payload;
    });
    builder.addCase(ApprovedSubmitApi.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
    builder.addCase(ApprovedList.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(ApprovedList.fulfilled, (state, action) => {
      state.loading = false;
      state.Approvedlist = action.payload;
    });
    builder.addCase(ApprovedList.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
  },
});

export default ApprovedSlice.reducer;
