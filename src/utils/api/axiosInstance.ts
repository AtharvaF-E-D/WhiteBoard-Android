import axios from "axios"

const axiosInstance = axios.create({
  baseURL: "https://api.promarkai.in/",
})

export default axiosInstance
