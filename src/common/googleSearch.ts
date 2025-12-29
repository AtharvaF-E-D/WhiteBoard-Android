import axios from 'axios';

const CUSTOM_SEARCH_API_KEY = 'AIzaSyBBI1KEWJlhTxTlu2Remvki62y2q7GI_24'; // Replace with your API key

const CX = '550dc21fc9d2940a9'; // Replace with your search engine ID

export async function searchImages(query: string) {
  const response = await axios.get(
    `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(query)}&cx=${CX}&searchType=image&key=${CUSTOM_SEARCH_API_KEY}`
  );
  return response.data.items || [];
} 
