import api from "./api";

/**
 * Fetches the dashboard analytics data for the currently authenticated user.
 * @returns {Promise<object>} An object containing user stats and platform stats.
 */
export const getDashboardData = async () => {
  try {
    const response = await api.get("/dashboard");
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to fetch dashboard data");
  }
};
