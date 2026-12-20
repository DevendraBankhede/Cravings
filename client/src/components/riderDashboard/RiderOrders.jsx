import React, { useEffect, useState } from "react";
import Loader from "../Loader";
import api from "../../config/Apiconfig";
import toast from "react-hot-toast";

const RiderOrders = () => {
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRiderOrders = async () => {
    try {
      setIsLoading(true);
      const [availRes, myRes] = await Promise.all([
        api.get("/rider/available-orders"),
        api.get("/rider/my-orders"),
      ]);
      setAvailableOrders(availRes.data.data || []);
      setMyOrders(myRes.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch rider orders");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRiderOrders();
  }, []);

  const handleAcceptOrder = async (orderId) => {
    try {
      await api.post(`/rider/accept-order/${orderId}`);
      toast.success("Order accepted for delivery!");
      fetchRiderOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to accept order");
    }
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await api.patch(`/rider/update-status/${orderId}`, { status });
      toast.success(`Status updated to ${status}`);
      fetchRiderOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  if (isLoading) return <Loader height="100%" width="100%" />;

  return (
    <div className="overflow-y-auto h-full p-2 space-y-6">
      {/* Active Deliveries */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-(--color-base-content)">My Active Deliveries</h2>
        <div className="bg-(--color-base-200) p-4 rounded-lg shadow-xs">
          {myOrders.length === 0 ? (
            <p className="text-center py-4 text-(--color-secondary) text-sm">No active delivery assignments</p>
          ) : (
            <div className="space-y-3">
              {myOrders.map((order) => (
                <div
                  key={order._id}
                  className="p-4 bg-(--color-base-100) rounded-xl border border-(--color-base-300) flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="font-bold text-sm">Order #{order._id.slice(-6).toUpperCase()}</h4>
                    <p className="text-xs text-(--color-secondary)">
                      Restaurant: <strong>{order.restaurantId?.restaurantName || "Restaurant"}</strong>
                    </p>
                    <p className="text-xs text-(--color-secondary)">
                      Delivery Address: {order.deliveryAddress?.address}, {order.deliveryAddress?.city}
                    </p>
                    <p className="text-xs mt-1">
                      Status: <span className="font-bold text-blue-600 capitalize">{order.orderStatus}</span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {order.orderStatus !== "delivered" && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(order._id, "pickedUp")}
                          className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold"
                        >
                          Picked Up
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(order._id, "onTheWay")}
                          className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
                        >
                          On The Way
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(order._id, "delivered")}
                          className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-semibold"
                        >
                          Mark Delivered
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Available Jobs to Accept */}
      <div>
        <h2 className="text-xl font-bold mb-3 text-(--color-base-content)">Available Delivery Requests</h2>
        <div className="bg-(--color-base-200) p-4 rounded-lg shadow-xs">
          {availableOrders.length === 0 ? (
            <p className="text-center py-4 text-(--color-secondary) text-sm">No new orders available for pickup</p>
          ) : (
            <div className="space-y-3">
              {availableOrders.map((order) => (
                <div
                  key={order._id}
                  className="p-4 bg-(--color-base-100) rounded-xl border border-(--color-base-300) flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-bold text-sm">Order #{order._id.slice(-6).toUpperCase()}</h4>
                    <p className="text-xs text-(--color-secondary)">
                      Restaurant: {order.restaurantId?.restaurantName} ({order.restaurantId?.city})
                    </p>
                    <p className="text-xs font-semibold text-(--color-primary) mt-1">
                      Earnings Bill: ₹{order.billDetails?.finalAmount}
                    </p>
                  </div>
                  <button
                    onClick={() => handleAcceptOrder(order._id)}
                    className="px-4 py-2 bg-(--color-primary) text-(--color-primary-content) font-bold text-xs rounded-lg hover:opacity-90 transition"
                  >
                    Accept Delivery
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RiderOrders;