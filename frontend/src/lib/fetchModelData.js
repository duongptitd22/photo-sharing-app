export const API_BASE_URL = "http://localhost:8888/api";

/**
 * Fetches model data from the backend API
 * @param {string} url - The API endpoint URL (e.g., "/user/list", "/user/:id", "/photosOfUser/:id")
 * @returns {Promise} - A promise that resolves to the model data
 */
async function fetchModel(url, options = {}) {
  try {
    const token = localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers: headers,
    });

    if (!response.ok) {
      if (response.status === 401) {
        console.log("Unauthorized! Redirecting to login...");
      }
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        // If response is not JSON (e.g., HTML error page), use status text
        errorData = { error: `HTTP error! status: ${response.status}` };
      }
      throw new Error(
        errorData.error || `HTTP error! status: ${response.status}`
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching model data:", error);
    throw error;
  }
}

export default fetchModel;
