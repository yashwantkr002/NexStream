// src/services/api.js
import axios from 'axios';

// 2026 Vite Standard Environment Variables
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // कुकीज़ और सेशन्स को बैकएंड के साथ सिंक रखने के लिए अनिवार्य
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Attach access token natively
api.interceptors.request.use(
  (config) => {
    // लोकलस्टोरेज से स्ट्रिंग को क्लीन करके टोकन उठाएं
    const token = localStorage.getItem('accessToken')?.replace(/^"|"$/g, '');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Silent Background Refresh Token Mechanism
api.interceptors.response.use(
  (response) => {
    // कंट्रोलर्स का काम आसान करने के लिए सीधे बैकएंड का 'data' रिस्पॉन्स भेजें
    // ध्यान दें: रिफ्रेश टोकन रिक्वेस्ट दोबारा फायर होने पर यह इंटरसेप्टर 'response.data' ही लौटाएगा,
    // इसलिए री-ट्राई ब्लॉक (नीचे) में इसका ध्यान रखा गया है।
    return response?.data;
  },
  async (error) => {
    const originalRequest = error.config;

    // यदि बैकएंड 401 फेंकता है और यह रिक्वेस्ट दोबारा नहीं भेजी गई है
    if (error.response?.status === 401 && !originalRequest._retry) {
      
      // ⚡ गार्ड क्लॉज़: जांचें कि क्या यह रिक्वेस्ट Auth-related (Login/Register/Refresh) राउट्स से है
      const isAuthRoute = 
        originalRequest.url?.includes("/users/login") ||
        originalRequest.url?.includes("/users/register") ||
        originalRequest.url?.includes("/users/refresh-token") ||
        originalRequest.url?.includes("/users/forgot-password") ||
        originalRequest.url?.includes("/users/reset-password");

      // अगर यह Auth Route है, तो रिफ्रेश टोकन प्रोसेस मत चलाओ, सीधे बैकएंड एरर को रिजेक्ट करो
      if (isAuthRoute) {
        const authError = error.response?.data?.message || error.message || "Authentication Failed";
        return Promise.reject({
          message: authError,
          statusCode: error.response?.status || 500,
          data: error.response?.data || null,
        });
      }

      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken')?.replace(/^"|"$/g, '');

      if (!refreshToken) {
        redirectToLogin();
        return Promise.reject("NexStream Session Exception: No Refresh Node Found");
      }

      try {
        // टोकन रिन्यू करने के लिए सीधे बेस axios का उपयोग करें (ताकि यह इंटरसेप्टर लूप में न फंसे)
        const response = await axios.post(`${BASE_URL}/users/refresh-token`, { refreshToken }, { withCredentials: true });
        
        // बैकएंड का ApiResponse पार्सिंग लॉजिक: response.data.data
        const newAccessToken = response?.data?.data?.accessToken;

        if (!newAccessToken) {
          throw new Error('Refresh Token Lifecycle Expired');
        }

        localStorage.setItem('accessToken', newAccessToken);
        
        // ओरिजिनल रिक्वेस्ट के हेडर को नए टोकन से अपडेट करें और दोबारा फायर करें
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        
        // चूंकि मूल इंटरसेप्टर (response => response.data) रिटर्न कर चुका है, 
        // इसलिए री-ट्राई वाली रिक्वेस्ट का आउटपुट सीधे वापस भेजने के लिए 'api(originalRequest)' रिटर्न करें।
        return api(originalRequest);

      } catch (refreshError) {
        console.error("💥 NexStream Security Alert: Token Refresh Core Engine Crashed.");
        redirectToLogin();
        return Promise.reject(refreshError?.response?.data?.message || "Session Expired");
      }
    }

    const apiError = {
      message: error.response?.data?.message || error.message || "NexStream System Error: Network Interruption",
      statusCode: error.response?.status || 500,
      data: error.response?.data || null,
    };
    return Promise.reject(apiError);
  }
);

function redirectToLogin() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}

export default api;