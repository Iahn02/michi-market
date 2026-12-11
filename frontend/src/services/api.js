// Única puerta de entrada a los datos: una función por ruta del contrato de la API.
// Con VITE_API_URL definida se usa la API real; sin ella, la simulada.
import axios from 'axios'
import mockAdapter from './mockAdapter'

const TOKEN_KEY = 'michi_token'
export const SESSION_EXPIRED = 'michi:session-expired'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

const baseURL = import.meta.env.VITE_API_URL
const http = axios.create(baseURL ? { baseURL } : { adapter: mockAdapter })

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && error.config.url !== '/login') {
    window.dispatchEvent(new Event(SESSION_EXPIRED))
  }
  return Promise.reject(error)
})

export const errorMessage = (error) => error.response?.data?.error ?? 'No pudimos conectar con el servidor'

const data = (response) => response.data

export const registerUser = (user) => http.post('/users', user).then(data)
export const loginUser = (credentials) => http.post('/login', credentials).then(data)
export const getMe = () => http.get('/me').then(data)
export const getCategories = () => http.get('/categories').then(data)
export const getPosts = (params) => http.get('/posts', { params }).then(data)
export const getPost = (id) => http.get(`/posts/${id}`).then(data)
export const createPost = (post) => http.post('/posts', post).then(data)
export const updatePost = (id, post) => http.put(`/posts/${id}`, post).then(data)
export const deletePost = (id) => http.delete(`/posts/${id}`).then(data)
export const getMyPosts = () => http.get('/me/posts').then(data)
export const getMyFavorites = () => http.get('/me/favorites').then(data)
export const addFavorite = (postId) => http.post('/me/favorites', { post_id: postId }).then(data)
export const removeFavorite = (postId) => http.delete(`/me/favorites/${postId}`).then(data)
