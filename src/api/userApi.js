import axiosClient from './axiosClient';

export const userApi = {
    getAll: async (params) => {
        return await axiosClient.get('/users', { params });
    },
    getById: async (id) => {
        return await axiosClient.get(`/users/${id}`);
    },
    create: async (data) => {
        return await axiosClient.post('/users', data);
    },
    update: async (id, data) => {
        return await axiosClient.put(`/users/${id}`, data);
    },
    delete: async (id) => {
        return await axiosClient.delete(`/users/${id}`);
    }
};
