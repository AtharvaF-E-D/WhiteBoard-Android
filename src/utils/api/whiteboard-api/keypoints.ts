import axios from "../axiosInstance";

const ExtractKeypointsApi = async (payload: any) => {
    try {
        const response = await axios.post("/extract_keypoints", payload,);
        return response.data;
    } catch (error) {
        console.error("Failed to create generate Quiz:", error);
        throw error;
    }
};

export { ExtractKeypointsApi };