import axios from "../axiosInstance2";

const LoginUser = async (payload: any) => {
    try {
        const response = await axios.post("/user/login", payload,);
        return response.data;
    } catch (error) {
        console.error("Failed to upload resume:", error);
        throw error;
    }
};

export { LoginUser };