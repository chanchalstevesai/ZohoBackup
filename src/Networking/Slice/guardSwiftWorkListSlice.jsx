import { createSlice } from "@reduxjs/toolkit";
import { GetuserDetail, GetuserList } from "../APIs/UserGetDetails";
import { guardSwiftWorkList } from "../APIs/gaurdSwiftWorkApi";

const guardSwiftWorkListSlice = createSlice({
  name: "guardSwiftWorkListSlice",
  initialState: {
    GuardData: [],
    loading: false,
    error: null,
  },

  extraReducers: (builder) => {
    builder
      .addCase(guardSwiftWorkList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(guardSwiftWorkList.fulfilled, (state, action) => {
        state.loading = false;
        state.GuardData = action.payload;
        //console.log(state.GuardData, "state.GuardData");
      })
      .addCase(guardSwiftWorkList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });
  },
});

export default guardSwiftWorkListSlice.reducer;
