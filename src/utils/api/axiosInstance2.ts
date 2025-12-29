import axios from "axios"

export const axiosInstance2 = axios.create({
  baseURL: "https://preferme.in/whiteboardapi/",
})

export default axiosInstance2
