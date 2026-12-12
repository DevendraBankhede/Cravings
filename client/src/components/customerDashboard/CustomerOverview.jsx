import React, { useEffect, useState } from "react";
import api from "../../config/Apiconfig";
import Loader from "../Loader";

const CustomerOverview = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOverviewData = async () => {
      try {
        const res = await api.get("/customer/all-orders");
        setOrders(res.data.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOverviewData();
  }, []);

  if (isLoading) return <Loader height="100%" width="100%" />;

  const totalSpent = orders
    .filter((o) => o.paymentDetails?.paymentStatus === "completed")
    .reduce((sum, o) => sum + (o.billDetails?.finalAmount || 0), 0);

  const recentOrders = orders.slice(0, 3);

  return (
    <div className="overflow-y-auto h-full p-2">
      <h2 className="text-2xl font-bold mb-6 text-(--color-base-content)">Customer Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-(--color-base-200) p-5 rounded-xl shadow-xs border border-(--color-base-300)">
          <p className="text-(--color-secondary) text-sm font-medium">Total Orders Placed</p>
          <p className="text-3xl font-bold mt-1 text-(--color-base-content)">{orders.length}</p>
        </div>
        <div className="bg-(--color-base-200) p-5 rounded-xl shadow-xs border border-(--color-base-300)">
          <p className="text-(--color-secondary) text-sm font-medium">Total Amount Spent</p>
          <p className="text-3xl font-bold mt-1 text-(--color-primary)">₹{Math.round(totalSpent * 100) / 100}</p>
        </div>
      </div>

      <div className="bg-(--color-base-200) p-5 rounded-xl shadow-xs border border-(--color-base-300)">
        <h3 className="font-bold text-base mb-4 text-(--color-base-content)">Recent Orders</h3>
        {recentOrders.length === 0 ? (
          <p className="text-(--color-secondary) text-sm">No recent orders found</p>
        ) : (
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div
                key={order._id}
                className="flex items-center justify-between p-3 bg-(--color-base-100) rounded-lg border border-(--color-base-300)"
              >
                <div>
                  <p className="font-semibold text-sm">
                    Order #{order._id.slice(-6).toUpperCase()}
                  </p>
                  <p className="text-xs text-(--color-secondary)">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-(--color-primary)">
                    ₹{order.billDetails?.finalAmount}
                  </p>
                  <span className="text-xs font-semibold capitalize px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                    {order.orderStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerOverview;