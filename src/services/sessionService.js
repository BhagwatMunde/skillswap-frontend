import api from "./api";

/**
 * Schedules a new session for an accepted skill request.
 * @param {number} skillRequestId - The ID of the accepted skill request.
 * @param {string} scheduledTime - The ISO string for the scheduled date and time.
 * @returns {Promise<object>} The newly created session object.
 */
export const scheduleSession = async (skillRequestId, scheduledTime) => {
  try {
    const response = await api.post("/sessions", {
      skillRequestId,
      scheduledTime,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to schedule session");
  }
};

/**
 * Fetches all sessions for the currently authenticated user.
 * @returns {Promise<Array>} A list of the user's sessions.
 */
export const getUserSessions = async () => {
  try {
    const response = await api.get("/sessions/my-sessions");
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to fetch sessions");
  }
};

/**
 * Updates the status of a specific session.
 * @param {number} sessionId - The ID of the session to update.
 * @param {string} status - The new status ('COMPLETED' or 'CANCELLED').
 * @returns {Promise<object>} The updated session object.
 */
export const updateSessionStatus = async (sessionId, status) => {
  try {
    const response = await api.put(`/sessions/${sessionId}/status`, { status });
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to update session status");
  }
};
