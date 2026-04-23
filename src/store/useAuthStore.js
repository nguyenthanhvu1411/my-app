import { create } from 'zustand';
import { authApi } from '../api/authApi';

const TOKEN_KEY = 'wms_token';
const REFRESH_KEY = 'wms_refreshToken';
const USER_KEY = 'wms_user';

// Hydrate from localStorage on startup
const loadPersistedUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const useAuthStore = create((set, get) => ({
  user: loadPersistedUser(),
  token: localStorage.getItem(TOKEN_KEY) || null,
  isLoading: false,
  error: null,

  // ── LOGIN ──────────────────────────────────────────────────
  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authApi.login(email, password);
      // axiosClient unwraps ApiResponse → res is LoginResponse directly
      const data = res?.data ?? res;
      const { accessToken, refreshToken, user } = data;

      localStorage.setItem(TOKEN_KEY, accessToken);
      localStorage.setItem(REFRESH_KEY, refreshToken);
      localStorage.setItem(USER_KEY, JSON.stringify(user));

      set({ user, token: accessToken, isLoading: false });
      return { success: true };
    } catch (err) {
      const msg = err?.message || 'Đăng nhập thất bại';
      set({ isLoading: false, error: msg });
      return { success: false, message: msg };
    }
  },

  // ── REGISTER ───────────────────────────────────────────────
  register: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      await authApi.register(payload);
      set({ isLoading: false });
      return { success: true };
    } catch (err) {
      const msg = err?.message || 'Đăng ký thất bại';
      set({ isLoading: false, error: msg });
      return { success: false, message: msg };
    }
  },

  // ── LOGOUT ─────────────────────────────────────────────────
  logout: async () => {
    const refreshToken = localStorage.getItem(REFRESH_KEY);
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken); // revoke on server
      }
    } catch {
      // Server-side revoke failed — still clear client
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_KEY);
      localStorage.removeItem(USER_KEY);
      set({ user: null, token: null, error: null });
    }
  },

  // ── HELPERS ────────────────────────────────────────────────
  setUser: (user) => set({ user }),
  clearError: () => set({ error: null }),
  isAuthenticated: () => !!get().token && !!get().user,
}));

export default useAuthStore;