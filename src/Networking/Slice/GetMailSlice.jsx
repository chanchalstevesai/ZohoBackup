import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  selectedEmail: localStorage.getItem("selectedEmail") || "",
};

const usermailSlice = createSlice({
  name: "usermail",
  initialState,
  reducers: {
    setSelectedUsermail: (state, action) => {
      state.selectedEmail = action.payload;

      localStorage.setItem("selectedEmail", action.payload);
    },
    clearSelectedUsermail: (state) => {
      state.selectedEmail = "";
      localStorage.removeItem("selectedEmail");
    },
  },
});

export const { setSelectedUsermail, clearSelectedUsermail } =
  usermailSlice.actions;
export default usermailSlice.reducer;
