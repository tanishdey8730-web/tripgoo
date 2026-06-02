import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

let accessToken = null
let refreshPromise = null

const client = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 20000,
})

client.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

client.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config
    if (!original || original._retry) throw error
    const status = error.response?.status
    if (status !== 401) throw error

    original._retry = true
    try {
      refreshPromise ||= client.post('/auth/refresh')
      const { data } = await refreshPromise
      refreshPromise = null
      accessToken = data.accessToken
      original.headers = original.headers || {}
      original.headers.Authorization = `Bearer ${accessToken}`
      return client(original)
    } catch (e) {
      refreshPromise = null
      throw e
    }
  },
)

function unwrap(res) {
  return res.data
}

export const api = {
  setAccessToken(token) {
    accessToken = token
  },
  async get(path) {
    return unwrap(await client.get(path))
  },
  async post(path, body) {
    return unwrap(await client.post(path, body))
  },
  async put(path, body) {
    return unwrap(await client.put(path, body))
  },
  async del(path) {
    return unwrap(await client.delete(path))
  },
  async patch(path, body) {
    return unwrap(await client.patch(path, body))
  },
  async postForm(path, formData) {
    return unwrap(
      await client.post(path, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
    )
  },
  getClient() {
    return client
  },
}

