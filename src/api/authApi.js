import axiosClient from './axiosClient';

export const authApi = {
  login: async (email, password) =>
    axiosClient.post('/auth/login', { email, password }),

  register: async ({ username, email, password, fullName, phoneNumber, role, warehouseId }) =>
    axiosClient.post('/auth/register', {
      username,
      email,
      password,
      fullName,
      phoneNumber: phoneNumber || null,
      // Backend PublicRegisterRequest requires Role & WarehouseId
      // Staff is the safe default for self-registration
      role: role ?? 2, // UserRole.Staff = 2
      warehouseId: warehouseId ?? null,
    }),

  // Backend Logout endpoint expects: { refreshToken: string }
  logout: async (refreshToken) =>
    axiosClient.post('/auth/logout', { refreshToken }),

  getMe: async () =>
    axiosClient.get('/auth/me'),

  refreshToken: async (refreshToken) =>
    axiosClient.post('/auth/refresh', { refreshToken }),

  changePassword: async (currentPassword, newPassword) =>
    axiosClient.post('/auth/change-password', { currentPassword, newPassword }),
};

export default authApi;