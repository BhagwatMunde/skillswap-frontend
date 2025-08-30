import api from "./api";

// Function to add a skill for the authenticated user
// It sends skillId (Long) and offering (boolean) in the request body.
export const addUserSkill = async (skillId, skillType) => {
  // Convert frontend 'skillType' string ('CAN_TEACH' or 'WANT_TO_LEARN')
  // to backend 'offering' boolean (true or false) as per your DTO
  const offering = skillType === "CAN_TEACH";

  try {
    const response = await api.post("/user-skills", {
      skillId: skillId, // Matches Long skillId in AddUserSkillRequest
      offering: offering, // Matches boolean offering in AddUserSkillRequest
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Function to get all skills for a specific user.
export const getUserSkills = async () => {
  try {
    // FIX: This now calls the new /api/user-skills endpoint without a userId,
    // as the backend automatically knows who the user is from the JWT.
    const response = await api.get(`/user-skills`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Function to remove a user skill.
// Backend expects skillId as a path variable (e.g., /api/user-skills/{skillId})
export const removeUserSkill = async (skillId) => {
  try {
    const response = await api.delete(`/user-skills/${skillId}`); // Sends skillId as path variable
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Function to get all available skills in the system.
export const getAllSkills = async () => {
  try {
    const response = await api.get("/skills");
    return response.data;
  } catch (error) {
    throw error;
  }
};
