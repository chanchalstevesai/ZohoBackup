import axiosInstance from "../../Component/Interceptor";

export const viewMemberActivity = async (filters = {}) => {
  try {
    const email = filters.email || Store.getState().usermail.selectedEmail;

    const params = {};
    if (email) params.email = email;
    if (filters.status) params.status = filters.status;
    if (filters.date_from) params.date_from = filters.date_from;
    if (filters.date_to) params.date_to = filters.date_to;

    const response = await axiosInstance.get("subcontractor/members-activity", { params });

    return {
      members: response.data.data || [],
      totalGuards: response.data.total_guards || 0,
    };
  } catch (error) {
    console.error("Error fetching member activity:", error);
    throw error;
  }
};
