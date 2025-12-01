import axios from "axios";

const BASE_URL = "http://localhost:3001";

const apiInstance = axios.create({ baseURL: BASE_URL });

apiInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
    }
    return Promise.reject(error);
  }
);

export default class Api {
  static async getAllPosts(params = {}) {
    const res = await apiInstance.get("/posts", { params });
    return res.data;
  }

  static async getPost(id) {
    const res = await apiInstance.get(`/posts/${id}`);
    return res.data;
  }

  static async createPost(post, token) {
    const res = await apiInstance.post("/posts", post, { headers: { authorization: token } });
    return res.data;
  }

  static async updatePost(id, post, token) {
    const res = await apiInstance.put(`/posts/${id}`, post, { headers: { authorization: token } });
    return res.data;
  }

  static async deletePost(id, token) {
    const res = await apiInstance.delete(`/posts/${id}`, { headers: { authorization: token } });
    return res.data;
  }

  static async createComment(postId, comment, token) {
    const res = await apiInstance.post(`/posts/${postId}/comments`, comment, { headers: { authorization: token } });
    return res.data;
  }

  static async deleteComment(postId, commentId, token) {
    const res = await apiInstance.delete(`/posts/${postId}/comments/${commentId}`, { headers: { authorization: token } });
    return res.data;
  }

  static async login({ email, password }) {
    const res = await apiInstance.post("/users/login", { email, password });
    return res.data;
  }

  static async registration(user) {
    const res = await apiInstance.post("/users/registration", user);
    return res.data;
  }

  static async getProfile(token) {
    const res = await apiInstance.get("/users/profile", { headers: { authorization: token } });
    return res.data;
  }
}
