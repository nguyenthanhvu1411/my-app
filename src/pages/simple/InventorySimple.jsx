import React, { useEffect, useState } from "react";
import { inventoryService } from "../../api/simpleService";

/**
 * Một ví dụ về cách gọi API và hiển thị dữ liệu ra bảng đơn giản.
 * Bao gồm: Loading, Error handling, và Hiển thị dữ liệu.
 */
export default function InventorySimple() {
  const [data, setData] = useState([]);      // Lưu dữ liệu từ API
  const [loading, setLoading] = useState(true); // Trạng thái đang tải
  const [error, setError] = useState(null);    // Trạng thái lỗi

  // Hàm thực hiện gọi API
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await inventoryService.getStock({ page: 1, pageSize: 10 });
      // Giả sử API trả về { data: { items: [...] } }
      setData(response.data?.items || []);
    } catch (err) {
      setError(err.message || "Không thể tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  };

  // Gọi API ngay khi component được render lần đầu
  useEffect(() => {
    fetchData();
  }, []);

  // 1. Hiển thị khi đang tải
  if (loading) {
    return (
      <div className="flex items-center justify-center p-10 h-64">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-3 font-medium text-slate-500">Đang tải dữ liệu...</span>
      </div>
    );
  }

  // 2. Hiển thị khi có lỗi
  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 m-6">
        <p className="font-bold">⚠️ Có lỗi xảy ra:</p>
        <p className="text-sm">{error}</p>
        <button 
          onClick={fetchData}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700"
        >
          Thử lại
        </button>
      </div>
    );
  }

  // 3. Hiển thị dữ liệu ra bảng
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-slate-800 tracking-tight">Danh sách tồn kho (Sơ khai)</h1>
      
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 uppercase text-[11px] font-bold tracking-wider">
            <tr>
              <th className="px-6 py-4">Sản phẩm</th>
              <th className="px-6 py-4">Vị trí</th>
              <th className="px-6 py-4">Số lượng</th>
              <th className="px-6 py-4">Số lô</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-700">{item.productName}</td>
                <td className="px-6 py-4 text-slate-500">{item.locationCode}</td>
                <td className="px-6 py-4 font-bold text-slate-900">{item.qtyOnHand}</td>
                <td className="px-6 py-4 text-slate-400 italic">{item.lotNumber || "—"}</td>
              </tr>
            ))}

            {data.length === 0 && (
              <tr>
                <td colSpan="4" className="px-6 py-10 text-center text-slate-400">
                  Không tìm thấy dữ liệu tồn kho.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
