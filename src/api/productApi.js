import axiosClient from './axiosClient';

const cleanParams = (params = {}) =>
    Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
    );

const buildImageFormData = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return formData;
    
};

export const productApi = {
    list: async (params = {}) => {
        return await axiosClient.get('/products', { params: cleanParams(params) });
    },
    getAll: async (params = {}) => {
        return await productApi.list(params);
    },
    getById: async (id) => {
        return await axiosClient.get(`/products/${id}`);
    },
    getBySku: async (sku) => {
        return await axiosClient.get(`/products/sku/${encodeURIComponent(sku)}`);
    },
    getByBarcode: async (barcode) => {
        return await axiosClient.get(`/products/by-barcode/${encodeURIComponent(barcode)}`);
    },
    create: async (payload) => {
        return await axiosClient.post('/products', payload);
    },
    update: async (id, payload) => {
        return await axiosClient.put(`/products/${id}`, payload);
    },
    remove: async (id) => {
        return await axiosClient.delete(`/products/${id}`);
    },
    delete: async (id) => {
        return await productApi.remove(id);
    },
    uploadImage: async (id, file) => {
        return await axiosClient.post(`/products/${id}/upload-image`, buildImageFormData(file), {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
    getStock: async (id) => {
        return await axiosClient.get(`/products/${id}/stock`);
    },
    getTransactions: async (id, params = {}) => {
        return await axiosClient.get(`/products/${id}/transactions`, { params: cleanParams(params) });
    },
    setActive: async (id, isActive) => {
        return await axiosClient.patch(`/products/${id}/active`, { isActive });
    },
    getCategories: async (params = {}) => {
        return await axiosClient.get('/categories', { params: cleanParams(params) });
    },
    getUoms: async (params = {}) => {
        return await axiosClient.get('/uom', { params: cleanParams(params) });
    },
};

export default productApi;
