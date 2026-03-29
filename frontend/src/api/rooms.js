import client from './client';

export const roomsApi = {
  list: (params) => client.get('/rooms', { params }),
  get: (id, params) => client.get(`/rooms/${id}`, { params }),
  create: (data) => client.post('/rooms', data),
  update: (id, data) => client.put(`/rooms/${id}`, data),
  delete: (id) => client.delete(`/rooms/${id}`),
  availability: (id) => client.get(`/rooms/${id}/availability`),
};
