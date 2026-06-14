import { api } from "./api";

/**
 * KrishiSetu API service layer.
 *
 * Endpoints mapped 1:1 from the reference backend client:
 * https://github.com/yuvara1/KrishiSetu (src/services/index.js)
 *
 * Base URL is configured via VITE_API_BASE_URL (see ./api.ts).
 * Generics are left open (`<T>`) so callers can supply their own response
 * types; replace `any` with concrete DTOs as the backend contract solidifies.
 */

/* ------------------------------------------------------------------ *
 * Auth
 * ------------------------------------------------------------------ */
export const authService = {
  register: (data: unknown) => api.post("/auth/register", data),
  login: (data: unknown) => api.post("/auth/login", data),
  getProfile: () => api.get("/auth/me"),
  logout: (token: string) =>
    api.post("/auth/logout", undefined, { authToken: token }),
  refresh: (refreshToken: string) =>
    api.post("/auth/refresh", undefined, { authToken: refreshToken }),
};

export { uploadImage } from "./imageUpload";

/* ------------------------------------------------------------------ *
 * Admin
 * ------------------------------------------------------------------ */
export const adminService = {
  getUsers: () => api.get("/admin/users"),
  getUsersPaged: (page = 0, size = 10) =>
    api.get("/admin/users/paged", { params: { page, size } }),
  getUser: (id: string | number) => api.get(`/admin/users/${id}`),
  updateUser: (id: string | number, data: unknown) =>
    api.put(`/admin/users/${id}`, data),
  deleteUser: (id: string | number) => api.delete(`/admin/users/${id}`),
};

/* ------------------------------------------------------------------ *
 * Crop batches
 * ------------------------------------------------------------------ */
export const cropService = {
  create: (data: unknown) => api.post("/crop-batches", data),
  getAll: () => api.get("/crop-batches"),
  getAllPaged: (page = 0, size = 6) =>
    api.get("/crop-batches/paged", { params: { page, size } }),
  getById: (id: string | number) => api.get(`/crop-batches/${id}`),
  update: (id: string | number, data: unknown) =>
    api.put(`/crop-batches/${id}`, data),
  delete: (id: string | number) => api.delete(`/crop-batches/${id}`),
  getByFarmer: (farmerId: string | number) =>
    api.get(`/crop-batches/farmer/${farmerId}`),
  getByFarmerPaged: (farmerId: string | number, page = 0, size = 6) =>
    api.get(`/crop-batches/farmer/${farmerId}/paged`, {
      params: { page, size },
    }),
  getByStatus: (status: string) => api.get(`/crop-batches/status/${status}`),
};

/* ------------------------------------------------------------------ *
 * Bids
 * ------------------------------------------------------------------ */
export const bidService = {
  create: (data: unknown) => api.post("/bids", data),
  getByCrop: (cropBatchId: string | number) =>
    api.get(`/bids/crop/${cropBatchId}`),
  getByCropPaged: (cropBatchId: string | number, page = 0, size = 10) =>
    api.get(`/bids/crop/${cropBatchId}/paged`, { params: { page, size } }),
  getByRetailer: (retailerId: string | number) =>
    api.get(`/bids/retailer/${retailerId}`),
  getByRetailerPaged: (retailerId: string | number, page = 0, size = 10) =>
    api.get(`/bids/retailer/${retailerId}/paged`, { params: { page, size } }),
  accept: (id: string | number) => api.put(`/bids/${id}/accept`),
  reject: (id: string | number) => api.put(`/bids/${id}/reject`),
  delete: (id: string | number) => api.delete(`/bids/${id}`),
};

/* ------------------------------------------------------------------ *
 * Orders
 * ------------------------------------------------------------------ */
export const orderService = {
  createFromBid: (bidId: string | number, deliveryAddress: unknown) =>
    api.post(`/orders/from-bid/${bidId}`, deliveryAddress),
  getById: (id: string | number) => api.get(`/orders/${id}`),
  getByFarmer: (farmerId: string | number) =>
    api.get(`/orders/farmer/${farmerId}`),
  getByFarmerPaged: (farmerId: string | number, page = 0, size = 10) =>
    api.get(`/orders/farmer/${farmerId}/paged`, { params: { page, size } }),
  getByRetailer: (retailerId: string | number) =>
    api.get(`/orders/retailer/${retailerId}`),
  getByRetailerPaged: (retailerId: string | number, page = 0, size = 10) =>
    api.get(`/orders/retailer/${retailerId}/paged`, { params: { page, size } }),
  getAll: () => api.get("/orders"),
  getAllPaged: (page = 0, size = 10) =>
    api.get("/orders/paged", { params: { page, size } }),
  updateStatus: (id: string | number, status: string) =>
    api.put(`/orders/${id}/status`, undefined, { params: { status } }),
};

/* ------------------------------------------------------------------ *
 * Payments
 * ------------------------------------------------------------------ */
export const paymentService = {
  create: (data: unknown) => api.post("/payments", data),
  getByOrder: (orderId: string | number) =>
    api.get(`/payments/order/${orderId}`),
  updateStatus: (id: string | number, data: unknown) =>
    api.put(`/payments/${id}/status`, data),
};

/* ------------------------------------------------------------------ *
 * Razorpay
 * ------------------------------------------------------------------ */
export const razorpayService = {
  createOrder: (bidId: string | number) =>
    api.post(`/payments/razorpay/create-order/${bidId}`),
  verifyPayment: (data: unknown) => api.post("/payments/razorpay/verify", data),
};

/* ------------------------------------------------------------------ *
 * Notifications
 * ------------------------------------------------------------------ */
export const notificationService = {
  getByUser: (userId: string | number) =>
    api.get(`/notifications/user/${userId}`),
  getUnreadCount: (userId: string | number) =>
    api.get(`/notifications/user/${userId}/unread-count`),
  markAsRead: (id: string | number) => api.put(`/notifications/${id}/read`),
  markAllAsRead: (userId: string | number) =>
    api.put(`/notifications/user/${userId}/read-all`),
};

/* ------------------------------------------------------------------ *
 * Profile
 * ------------------------------------------------------------------ */
export const profileService = {
  updateProfile: (data: unknown) => api.put("/auth/profile", data),
  changePassword: (data: unknown) => api.put("/auth/change-password", data),
  forgotPassword: (email: string, method: "email" | "sms" = "email") =>
    api.post("/auth/forgot-password", { email, method }),
  verifyOtp: (email: string, otp: string) =>
    api.post("/auth/verify-otp", { email, otp }),
  resetPassword: (email: string, otp: string, newPassword: string) =>
    api.post("/auth/reset-password", { email, otp, newPassword }),
};

/* ------------------------------------------------------------------ *
 * Invoice
 * ------------------------------------------------------------------ */
export const invoiceService = {
  download: (orderId: string | number) =>
    api.get<Blob>(`/orders/${orderId}/invoice`, { blob: true }),
};
