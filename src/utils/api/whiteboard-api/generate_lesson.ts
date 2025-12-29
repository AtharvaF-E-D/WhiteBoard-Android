import axios from "../axiosInstance";

const GenerateLesson = async (input: string | File) => {
 if (typeof input === "string") {
    const apiUrl = `/generate_lesson_from_video?video_url=${input}`;
    const response = await axios.post(apiUrl, {});
    return response.data;
  } else if (input instanceof File) {
    const formData = new FormData();
    formData.append("file", input);
    const response = await axios.post("/generate_lesson_from_image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    console.log("File upload response:", response);
    return response.data;
  } else {
    throw new Error("Unsupported input type");
  }
};

export { GenerateLesson };
