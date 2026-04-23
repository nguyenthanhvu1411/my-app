import { useQuery } from "@tanstack/react-query";
import orderApi from "../../../api/orderApi";

export const usePurchaseOrders = (params = {}) => {
  return useQuery({
    queryKey: ["orders", "purchase", params],
    queryFn: () => orderApi.getAllPurchaseOrders(params),
  });
};

export const useSalesOrders = (params = {}) => {
  return useQuery({
    queryKey: ["orders", "sales", params],
    queryFn: () => orderApi.getAllSalesOrders(params),
  });
};

export const useOrderDetails = (type, id) => {
  return useQuery({
    queryKey: ["orders", type, id],
    queryFn: () => (type === "purchase" ? orderApi.getPurchaseOrderById(id) : orderApi.getSalesOrderById(id)),
    enabled: !!id,
  });
};
