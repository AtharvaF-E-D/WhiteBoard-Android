import axios from "../axiosInstance";

const CreateOcr = async (payload: any) => {
    try {
        const response = await axios.post("/ocr", payload,);
        return response.data;
    } catch (error) {
        console.error("Failed to upload ocr:", error);
        throw error;
    }
};

export { CreateOcr };