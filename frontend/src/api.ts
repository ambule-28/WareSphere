import axios from 'axios'

const api = axios.create({ baseURL: '/api/v1' })

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token')
  if (token && cfg.headers) {
    cfg.headers.set('Authorization', `Bearer ${token}`)
  }
  return cfg
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Automatic 401 Unauthorized Interception
      localStorage.removeItem('token')
      window.dispatchEvent(new Event('auth:unauthorized'))
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
