import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const createBlog = async (payload) => {
  const { data } = await api.post("/api/blogs", payload);
  return data;
};

export const getBlog = async (threadId) => {
  const { data } = await api.get(`/api/blogs/${threadId}`);
  return data;
};

export const reviewResearch = async (threadId, payload) => {
  const { data } = await api.post(
    `/api/blogs/${threadId}/review/research`,
    payload
  );
  return data;
};

export const reviewDraft = async (threadId, payload) => {
  const { data } = await api.post(
    `/api/blogs/${threadId}/review/draft`,
    payload
  );
  return data;
};