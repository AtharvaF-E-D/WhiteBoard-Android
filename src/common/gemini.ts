import axios from 'axios';

const GEMINI_API_KEY = 'AIzaSyB9vp1K3RZy3_rKsZKcVD_QNLyUFQQ6lec'; // ⚠️ Replace with your actual key

export async function searchTextWithGemini(prompt: string): Promise<string> {
  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      contents: [{ parts: [{ text: prompt }] }]
    }
  );

  return response.data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}
