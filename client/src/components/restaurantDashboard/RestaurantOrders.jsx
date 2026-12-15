import React, { useEffect, useState } from "react";
import Loader from "../Loader";
import api from "../../config/Apiconfig";
import toast from "react-hot-toast";

const RestaurantOrders = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const res = await api.get("/restaurant/orders");
      setOrders(res.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch orders");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await api.patch(`/restaurant/order/${orderId}/status`, { status });
      toast.success(`Order status updated to ${status}`);
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update order status");
    }
  };

  if (isLoading) return <Loader height="100%" width="100%" />;

  return (
    <div className="overflow-y-auto h-full p-2">
      <h2 className="text-2xl font-bold mb-6 text-(--color-base-content)">Restaurant Orders</h2>
      <div className="bg-(--color-base-200) p-4 rounded-lg shadow-sm">
        {orders.length === 0 ? (
          <p className="text-center py-6 text-(--color-secondary)">No incoming orders</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-(--color-base-300) text-(--color-secondary)">
                  <th className="py-3 px-2">Order ID</th>
                  <th className="py-3 px-2">Customer</th>
                  <th className="py-3 px-2">Items</th>
                  <th className="py-3 px-2">Amount</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2 text-right">Actions</th>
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
                      {order.customerId?.customerId?.fullName || order.deliveryAddress?.name || "Customer"}
                      <div className="text-xs text-(--color-secondary)">
                        {order.deliveryAddress?.city}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-xs">
                      {order.orderItems?.length || 0} items
                    </td>
                    <td className="py-3 px-2 font-bold text-(--color-primary)">
                      ₹{order.billDetails?.finalAmount}
                    </td>
                    <td className="py-3 px-2 capitalize font-semibold text-xs">
                      {order.orderStatus}
                    </td>
                    <td className="py-3 px-2 text-right space-x-1">
                      {order.orderStatus === "pending" && (
                        <button
                          onClick={() => handleStatusUpdate(order._id, "accepted")}
                          className="px-2.5 py-1 bg-green-600 text-white rounded-md text-xs font-semibold hover:bg-green-700 transition"
                        >
                          Accept
                        </button>
                      )}
                      {order.orderStatus === "accepted" && (
                        <button
                          onClick={() => handleStatusUpdate(order._id, "preparing")}
                          className="px-2.5 py-1 bg-blue-600 text-white rounded-md text-xs font-semibold hover:bg-blue-700 transition"
                        >
                          Preparing
                        </button>
                      )}
                      {order.orderStatus === "preparing" && (
                        <button
                          onClick={() => handleStatusUpdate(order._id, "ready")}
                          className="px-2.5 py-1 bg-purple-600 text-white rounded-md text-xs font-semibold hover:bg-purple-700 transition"
                        >
                          Ready
                        </button>
                      )}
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

export default RestaurantOrders;