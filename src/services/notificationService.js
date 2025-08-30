import api from "./api";

/**
 * Fetches all notifications for the currently authenticated user.
 * @returns {Promise<Array>} A list of notification objects.
 */
export const getNotifications = async () => {
  try {
    const response = await api.get("/notifications");
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to fetch notifications");
  }
};

/**
 * Marks a specific notification as read.
 * @param {number} notificationId - The ID of the notification to update.
 * @returns {Promise<object>} The updated notification object.
 */
export const markAsRead = async (notificationId) => {
  try {
    const response = await api.put(`/notifications/${notificationId}/read`);
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || new Error("Failed to mark notification as read")
    );
  }
};
