import axios from "axios";
import { toast } from "react-toastify";
import { BaseURl, submitRegistration } from "../Networking/APIs/NWconfig";

const axiosInstance = axios.create({
  baseURL: BaseURl,
  headers: {
    "Content-Type": "multipart/form-data",
    "ngrok-skip-browser-warning": "true",
  },
});

axiosInstance.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    config.headers["Content-Type"] = "multipart/form-data";
  } else {
    config.headers["Content-Type"] = "application/json";
    config.headers["Accept"] = "application/json";
  }

  // Only attach auth for endpoints that require it
  const isPublicApplication = config.url?.includes(submitRegistration);
  const token = localStorage.getItem("token");
  if (!isPublicApplication && token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  } else {
    delete config.headers["Authorization"];
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data || {};
    const message =
      data.msg ||
      data.message ||
      data.error ||
      data.detail ||
      error.message ||
      "An error occurred.";
    //console.log(message, "message");

    if (status === 401) {
      // show any 401 message, not just expired token
      if (message === "Token has expired") {
        localStorage.removeItem("token");
        window.location.href = "/login";
        return Promise.reject(error);
      }
      // generic unauthorized error (such as bad credentials)
      toast.error(message || "Unauthorized. Please check your credentials.");
    } else if ([400, 403, 404, 409].includes(status)) {
      let errorMessage = "An error occurred. Please try again.";
      switch (status) {
        case 400:
          errorMessage =
            message || "Bad Request. Please check the input and try again.";
          break;
        case 403:
          errorMessage =
            message ||
            "Forbidden. You do not have permission to access this resource.";
          break;
        case 404:
          errorMessage =
            message || "Not Found. The requested resource could not be found.";
          break;
        case 409:
          errorMessage =
            message || "Conflict. There was a conflict with your request.";
          break;
      }
      toast.error(errorMessage);
    } else if (status >= 500) {
      toast.error(
        message || "An internal server error occurred. Please try again later."
      );
    } else if (!status) {
      toast.error("Network error. Please check your connection.");
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
