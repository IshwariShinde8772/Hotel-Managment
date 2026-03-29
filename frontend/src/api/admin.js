import client from './client';

export const adminApi = {
  dashboard: () => client.get('/admin/dashboard'),
  // Staff
  listStaff: (params) => client.get('/admin/staff', { params }),
  createStaff: (data) => client.post('/admin/staff', data),
  updateStaff: (id, data) => client.put(`/admin/staff/${id}`, data),
  deleteStaff: (id) => client.delete(`/admin/staff/${id}`),
  // Inventory
  listInventory: (params) => client.get('/admin/inventory', { params }),
  addInventory: (data) => client.post('/admin/inventory', data),
  updateInventory: (id, data) => client.put(`/admin/inventory/${id}`, data),
  deleteInventory: (id) => client.delete(`/admin/inventory/${id}`),
  // Maintenance
  listMaintenance: (params) => client.get('/admin/maintenance', { params }),
  updateMaintenance: (id, data) => client.put(`/admin/maintenance/${id}`, data),
  // Feedback
  listFeedback: () => client.get('/admin/feedback'),
  updateFeedback: (id, data) => client.put(`/admin/feedback/${id}`, data),
  deleteFeedback: (id) => client.delete(`/admin/feedback/${id}`),
  // Enquiries
  listEnquiries: () => client.get('/admin/enquiries'),
  respondEnquiry: (id, data) => client.put(`/admin/enquiries/${id}`, data),
  // Customers
  listCustomers: (params) => client.get('/admin/customers', { params }),
  // Reports
  reports: (params) => client.get('/admin/reports', { params }),
  // Settings
  getSettings: () => client.get('/admin/settings'),
  updateSettings: (data) => client.put('/admin/settings', data),
};

export const staffApi = {
  reportMaintenance: (data) => client.post('/staff/maintenance', data),
  submitFeedback: (data) => client.post('/staff/feedback', data),
  publishedFeedback: () => client.get('/staff/feedback/published'),
  submitEnquiry: (data) => client.post('/staff/enquiries', data),
  myTasks: () => client.get('/staff/tasks/my'),
  updateTask: (id, data) => client.put(`/staff/tasks/${id}`, data),
  createTask: (data) => client.post('/staff/tasks', data),
  listTasks: () => client.get('/staff/tasks'),
  myProfile: () => client.get('/staff/customer/profile'),
  updateProfile: (data) => client.put('/staff/customer/profile', data),
};
