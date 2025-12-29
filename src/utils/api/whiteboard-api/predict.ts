import axios from "../predictInstance";

const predictApi = async (payload: any) => {
    try {
        const response = await axios.post("/predict", payload,);
        return response.data;
    } catch (error) {
        console.error("Failed to create predict:", error);
        throw error;
    }
};

export { predictApi };