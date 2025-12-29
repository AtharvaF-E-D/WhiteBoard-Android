import axios from "../axiosInstance";

const GenerteQuizApi = async (payload: any) => {
    try {
        const response = await axios.post("/generate_mcqs", payload,);
        return response.data;
    } catch (error) {
        console.error("Failed to create generate Quiz:", error);
        throw error;
    }
};

export { GenerteQuizApi };

