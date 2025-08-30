import api from "./api";

/**
 * Updates a user's profile information.
 * @param {number} userId - The ID of the user to update.
 * @param {object} profileData - An object containing the new name and bio.
 * @returns {Promise<object>} The updated user data from the server.
 */
export const updateUserProfile = async (userId, profileData) => {
  try {
    // Your backend UserController expects a PUT request to /api/users/profile
    // and it gets the user from the security context, so we don't need the ID in the URL.
    // The body should contain the fields to update, e.g., { name: "New Name", bio: "New Bio" }
    const response = await api.put(`/users/profile`, profileData);
    return response.data;
  } catch (error) {
    // Re-throw the error to be caught by the component
    throw error.response?.data || new Error("Failed to update profile");
  }
};

/**
 * Finds users who are offering to teach a specific skill.
 * @param {number} skillId - The ID of the skill to search for.
 * @returns {Promise<Array>} A list of user objects.
 */
export const findUsersBySkill = async (skillId) => {
  try {
    const response = await api.get(`/users/teaches/${skillId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to find users");
  }
};

/**
 * --- NEW ---
 * Finds users who want to learn a specific skill.
 */
export const findUsersWhoWantToLearn = async (skillId) => {
  try {
    const response = await api.get(`/users/learns/${skillId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to find users");
  }
};
