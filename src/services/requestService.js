import api from "./api";

/**
 * Creates and sends a new skill request to another user.
 * @param {number} receiverId - The ID of the user receiving the request.
 * @param {number} skillId - The ID of the skill being requested.
 * @param {string} message - An optional message from the requester.
 * @returns {Promise<object>} The newly created skill request object.
 */
export const createRequest = async (receiverId, skillId, message) => {
  try {
    const response = await api.post("/skill-requests", {
      receiverId,
      skillId,
      message,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to send request");
  }
};

/**
 * Fetches all skill requests sent by the currently authenticated user.
 * @returns {Promise<Array>} A list of sent skill requests.
 */
export const getSentRequests = async () => {
  try {
    const response = await api.get("/skill-requests/sent");
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to fetch sent requests");
  }
};

/**
 * Fetches all skill requests received by the currently authenticated user.
 * @returns {Promise<Array>} A list of received skill requests.
 */
export const getReceivedRequests = async () => {
  try {
    const response = await api.get("/skill-requests/received");
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || new Error("Failed to fetch received requests")
    );
  }
};

/**
 * Updates the status of a specific skill request.
 * @param {number} requestId - The ID of the skill request to update.
 * @param {string} status - The new status ('ACCEPTED' or 'REJECTED').
 * @returns {Promise<object>} The updated skill request object.
 */
export const updateRequestStatus = async (requestId, status) => {
  try {
    const response = await api.put(`/skill-requests/${requestId}/status`, {
      status,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to update request status");
  }
};
