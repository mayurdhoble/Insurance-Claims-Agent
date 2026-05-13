import axios from 'axios'

const api = axios.create({ baseURL: '/api/claims' })

export const uploadClaim = (file) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const listClaims = () => api.get('/')
export const getClaim = (id) => api.get(`/${id}`)
export const deleteClaim = (id) => api.delete(`/${id}`)
