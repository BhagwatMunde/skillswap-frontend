import api from "./api";

export const login = async (email, password) => {
  try {
    const response = await api.post("/auth/login", { email, password });
    return response.data;
  } catch (error) {
    throw error.response?.data;
  }
};

export const register = async (userData) => {
  try {
    const response = await api.post("/auth/register", userData);
    return response.data;
  } catch (error) {
    throw error.response?.data;
  }
};

export const refreshToken = async () => {
  try {
    // Get refresh token from HttpOnly cookie
    const response = await api.post(
      "/auth/refresh",
      {},
      {
        withCredentials: true, // Necessary for cookies
      }
    );

    if (!response.data.accessToken) {
      throw new Error("Invalid refresh response");
    }

    localStorage.setItem("token", response.data.accessToken);
    return response.data.accessToken;
  } catch (error) {
    localStorage.removeItem("token");
    throw new Error("Session expired. Please login again.");
  }
};

export const getProfile = async () => {
  try {
    const response = await api.get("/users/profile", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`, // Add JWT token
      },
    });
    return response.data;
  } catch (error) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("token"); // Clear invalid token
      window.dispatchEvent(new Event("sessionExpired"));
    }
    throw error;
  }
};
