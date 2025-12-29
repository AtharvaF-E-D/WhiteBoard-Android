import axios from "axios"

const predictInstance = axios.create({
  baseURL: "https://api.promarkai.in/", // Changed to match allowed domain in CSP
})

export default predictInstance
