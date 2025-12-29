import axios from "../axiosInstance"

const RecognizeEquation = async (formData: any) => {
  try {
    const response = await axios.post("/recognize_equation", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return response.data
  } catch (error) {
    console.error("Failed to recognize equation:", error)
    throw error
  }
}

export { RecognizeEquation }
