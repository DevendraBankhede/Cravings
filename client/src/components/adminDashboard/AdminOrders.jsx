import React, { useEffect, useState } from "react";
import Loader from "../Loader";
import api from "../../config/Apiconfig";
import toast from "react-hot-toast";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/admin/orders");
        setOrders(res.data.data || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch platform orders");
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (isLoading) return <Loader height="100%" width="100%" />;

  return (
    <div className="overflow-y-auto h-full p-2">
      <h2 className="text-2xl font-bold mb-6 text-(--color-base-content)">All System Orders</h2>
      <div className="bg-(--color-base-200) p-4 rounded-lg shadow-sm">
        {orders.length === 0 ? (
          <p className="text-center py-6 text-(--color-secondary)">No orders found across system</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-(--color-base-300) text-(--color-secondary)">
                  <th className="py-3 px-2">Order ID</th>
                  <th className="py-3 px-2">Restaurant</th>
                  <th className="py-3 px-2">Customer</th>
                  <th className="py-3 px-2">Amount</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-(--color-base-300) hover:bg-(--color-base-100) transition"
                  >
                    <td className="py-3 px-2 font-mono text-xs font-semibold">
                      #{order._id.slice(-6).toUpperCase()}
                    </td>
                    <td className="py-3 px-2 font-medium">
                      {order.restaurantId?.restaurantName || "N/A"}
                    </td>
                    <td className="py-3 px-2 text-xs">
                      {order.deliveryAddress?.name || "Customer"}
                    </td>
                    <td className="py-3 px-2 font-bold text-(--color-primary)">
                      ₹{order.billDetails?.finalAmount}
                    </td>
                    <td className="py-3 px-2 capitalize font-semibold text-xs">
                      <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800">
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-xs text-(--color-secondary)">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;