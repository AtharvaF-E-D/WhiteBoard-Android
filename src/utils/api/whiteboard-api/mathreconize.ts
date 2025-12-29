import axios from "../axiosInstance";

const mathRecognition = async (payload: any) => {
    try {
        const response = await axios.post("/math_recognition", payload,);
        return response.data;
    } catch (error) {
        console.error("Failed to create math recognition:", error);
        throw error;
    }
};

export { mathRecognition };