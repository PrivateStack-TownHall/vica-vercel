import axios from "axios";

import {
  getGithubToken,
  shouldAttachGithubToken,
} from "@/lib/github-auth";

export const axiosUnauthenticated = axios.create({
  timeout: 30000,
});

const axiosInstance = axios.create({
  timeout: 30000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    // Only attach GitHub auth tokens on the server and only to api.github.com.
    if (typeof window === "undefined") {
      const githubToken = getGithubToken();

      if (githubToken && shouldAttachGithubToken(config.url, config.baseURL)) {
        config.headers.Authorization = `Bearer ${githubToken}`;
      }
    }

    return config;
  },

  (error) => Promise.reject(error),
);

export default axiosInstance;
