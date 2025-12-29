import axios from "../axiosInstance";

const summarizeApi = async (payload: any) => {
    try {
        const response = await axios.post("/summarize", payload,);
        return response.data;
    } catch (error) {
        console.error("Failed to create summarize:", error);
        throw error;
    }
};

export { summarizeApi };