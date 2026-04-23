import { create } from 'zustand';

const useGlobalStore = create(set => ({
  loading: false,
  setLoading: loading => set({ loading }),
}));

export default useGlobalStore;
