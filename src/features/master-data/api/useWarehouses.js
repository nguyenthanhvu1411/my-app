import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import masterDataApi from "../../../api/masterDataApi";
import toast from "react-hot-toast";

export const useWarehouses = () => {
  return useQuery({
    queryKey: ["master-data", "warehouses"],
    queryFn: () => masterDataApi.getWarehouses(),
  });
};

export const useWarehouseLocations = (warehouseId) => {
  return useQuery({
    queryKey: ["master-data", "locations", warehouseId],
    queryFn: () => masterDataApi.getWarehouseLocations(warehouseId),
    enabled: !!warehouseId,
  });
};

export const useWarehouseActions = () => {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (payload) => masterDataApi.createWarehouse(payload),
    onSuccess: () => {
      toast.success("Tạo kho hàng thành công");
      queryClient.invalidateQueries({ queryKey: ["master-data", "warehouses"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => masterDataApi.updateWarehouse(id, { ...payload, id }),
    onSuccess: () => {
      toast.success("Cập nhật kho hàng thành công");
      queryClient.invalidateQueries({ queryKey: ["master-data", "warehouses"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => masterDataApi.deleteWarehouse(id),
    onSuccess: () => {
      toast.success("Xóa kho hàng thành công");
      queryClient.invalidateQueries({ queryKey: ["master-data", "warehouses"] });
    },
  });

  const addLocationMutation = useMutation({
    mutationFn: ({ warehouseId, payload }) => masterDataApi.addWarehouseLocation(warehouseId, payload),
    onSuccess: (_, variables) => {
      toast.success("Đã thêm vị trí kho");
      queryClient.invalidateQueries({ queryKey: ["master-data", "locations", variables.warehouseId] });
    },
  });

  return {
    createWarehouse: createMutation.mutateAsync,
    updateWarehouse: updateMutation.mutateAsync,
    deleteWarehouse: deleteMutation.mutateAsync,
    addLocation: addLocationMutation.mutateAsync,
    isProcessing: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending || addLocationMutation.isPending,
  };
};
