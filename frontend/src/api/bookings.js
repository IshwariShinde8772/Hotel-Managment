import client from './client';

export const bookingsApi = {
  create: (data) => client.post('/bookings', data),
  verifyPayment: (data) => client.post('/bookings/verify-payment', data),
  walkIn: (data) => client.post('/bookings/walkin', data),
  myBookings: () => client.get('/bookings/my'),
  list: (params) => client.get('/bookings', { params }),
  today: () => client.get('/bookings/today'),
  get: (id) => client.get(`/bookings/${id}`),
  checkIn: (id) => client.put(`/bookings/${id}/checkin`),
  checkOut: (id) => client.put(`/bookings/${id}/checkout`),
  cancel: (id) => client.put(`/bookings/${id}/cancel`),
  getBill: (id) => client.get(`/bookings/${id}/bill`),
};
