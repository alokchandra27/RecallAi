import axios from "axios";


const API = axios.create({
  baseURL: "https://recallai-yfp2.onrender.com/api", // Yahan meri api ki  backend ki base URL hai
  headers: {
    "Content-Type": "application/json",
  },
  // withCredentials: true, // Agar aapko cookies bhejni hain toh ye zaruri hai
});

API.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);


API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("Session expired or unauthorized");

      // Optional:
      // localStorage.removeItem("token");
      // localStorage.removeItem("user");
    }

    return Promise.reject(error);
  }
);

export default API;
