import axios from 'axios';

const YOUTUBE_API_KEY = 'AIzaSyAUtCPJKLTVcAq6RX32My6fK2CPgVu1tbE'; // Replace with your YouTube API key
// const YOUTUBE_API_KEY = 'AIzaSyAglwsW95sI1Je7ZzaBKCmDdxfCS_vAiz0';  // Aditya youtube api key

export async function searchVideos(query: string) {
  const response = await axios.get(
    `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&key=${YOUTUBE_API_KEY}`
  );
  return response.data.items || [];
} 