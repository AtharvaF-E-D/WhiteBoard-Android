import axios from "../axiosInstance";

const SpeakApi = async (payload: any) => {
    try {
        const response = await axios.get("/speak", {
            params: payload,
            responseType: 'blob', // Set response type to blob to handle binary data
        });
        return response.data; // This will now be a Blob object
    } catch (error) {
        console.error("Failed to create speak:", error);
        throw error;
    }
};

export { SpeakApi };