import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import productApi from "../../../api/productApi";
import toast from "react-hot-toast";

export const useProducts = (params = {}) => {
  return useQuery({
    queryKey: ["master-data", "products", params],
    queryFn: () => productApi.list(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useProductActions = () => {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (payload) => productApi.create(payload),
    onSuccess: () => {
      toast.success("Product created successfully");
      queryClient.invalidateQueries({ queryKey: ["master-data", "products"] });
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => productApi.update(id, payload),
    onSuccess: () => {
      toast.success("Product updated successfully");
      queryClient.invalidateQueries({ queryKey: ["master-data", "products"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return {
    createProduct: createMutation.mutateAsync,
    updateProduct: updateMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
  };
};
