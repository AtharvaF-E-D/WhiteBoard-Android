import axios from "../axiosInstance";

const TranslateApi = async (payload: any) => {
    try {
        const response = await axios.get("/translate", {
            params: payload,
        });
        return response.data;
    } catch (error) {
        console.error("Failed to create translate:", error);
        throw error;
    }
};

export { TranslateApi };