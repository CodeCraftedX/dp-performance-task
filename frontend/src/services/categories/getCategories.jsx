import axios from "axios";
import { createErrorHandler } from "../../utilities/apiErrorHandler";

/**
 * Fetch all categories
 * @returns {Promise} - API response with categories data
 */
export async function getCategories() {
  try {
    const apiDomain = import.meta.env.VITE_BXDP_DEV_SERVER;
    const res = await axios.get(`${apiDomain}/categories`);
    return res.data;
  } catch (error) {
    const handleError = createErrorHandler('fetch categories', false);
    handleError(error);
  }
} 
