import api from "./api";

/**
 * Fetches a list of all users from the admin endpoint.
 */
export const getAllUsers = async () => {
  try {
    const response = await api.get("/admin/users");
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to fetch users");
  }
};

/**
 * Toggles the 'isActive' status of a user (ban/unban).
 */
export const toggleUserStatus = async (userId) => {
  try {
    const response = await api.put(`/admin/users/${userId}/toggle-status`);
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to update user status");
  }
};

/**
 * --- NEW (Admin Function) ---
 * Creates a new skill in the master list.
 * @param {object} skillData - The details of the new skill.
 * @returns {Promise<object>} The newly created skill object.
 */
export const createSkill = async (skillData) => {
  try {
    const response = await api.post("/skills", skillData);
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to create skill");
  }
};

/**
 * --- NEW (Admin Function) ---
 * Updates an existing skill.
 * @param {number} skillId - The ID of the skill to update.
 * @param {object} skillData - The new details for the skill.
 * @returns {Promise<object>} The updated skill object.
 */
export const updateSkill = async (skillId, skillData) => {
  try {
    const response = await api.put(`/skills/${skillId}`, skillData);
    return response.data;
  } catch (error) {
    throw error.response?.data || new Error("Failed to update skill");
  }
};

/**
 * --- NEW (Admin Function) ---
 * Deletes a skill from the master list.
 * @param {number} skillId - The ID of the skill to delete.
 * @returns {Promise<void>}
 */
export const deleteSkill = async (skillId) => {
  try {
    await api.delete(`/skills/${skillId}`);
  } catch (error) {
    throw error.response?.data || new Error("Failed to delete skill");
  }
};
