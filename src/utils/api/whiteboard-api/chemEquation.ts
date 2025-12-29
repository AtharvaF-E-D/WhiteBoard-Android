import axios from "../axiosInstance"

const RecognizeChemicalEquation = async (formData: any) => {
  try {
    const response = await axios.post("/recognize_chemical_equation", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return response.data
  } catch (error) {
    console.error("Failed to recognize equation:", error)
    throw error
  }
}

export { RecognizeChemicalEquation }
