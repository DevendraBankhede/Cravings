import React, { useEffect, useState } from "react";
import api from "../../config/Apiconfig";
import Loader from "../Loader";

const RestaurantOverview = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await api.get("/restaurant/orders");
        setOrders(res.data.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOverview();
  }, []);

  if (isLoading) return <Loader height="100%" width="100%" />;

  const totalRevenue = orders
    .filter((o) => o.paymentDetails?.paymentStatus === "completed")
    .reduce((sum, o) => sum + (o.billDetails?.finalAmount || 0), 0);

  const activeOrders = orders.filter((o) =>
    ["pending", "accepted", "preparing", "ready"].includes(o.orderStatus),
  );

  return (
    <div className="overflow-y-auto h-full p-2">
      <h2 className="text-2xl font-bold mb-6 text-(--color-base-content)">Restaurant Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-(--color-base-200) p-5 rounded-xl shadow-xs border border-(--color-base-300)">
          <p className="text-(--color-secondary) text-sm font-medium">Total Orders Received</p>
          <p className="text-3xl font-bold mt-1">{orders.length}</p>
        </div>
        <div className="bg-(--color-base-200) p-5 rounded-xl shadow-xs border border-(--color-base-300)">
          <p className="text-(--color-secondary) text-sm font-medium">Active In-Progress Orders</p>
          <p className="text-3xl font-bold mt-1 text-blue-600">{activeOrders.length}</p>
        </div>
        <div className="bg-(--color-base-200) p-5 rounded-xl shadow-xs border border-(--color-base-300)">
          <p className="text-(--color-secondary) text-sm font-medium">Total Sales Revenue</p>
          <p className="text-3xl font-bold mt-1 text-(--color-primary)">₹{Math.round(totalRevenue * 100) / 100}</p>
        </div>
      </div>

      <div className="bg-(--color-base-200) p-5 rounded-xl shadow-xs border border-(--color-base-300)">
        <h3 className="font-bold text-base mb-4 text-(--color-base-content)">Active Orders Queue</h3>
        {activeOrders.length === 0 ? (
          <p className="text-(--color-secondary) text-sm">No active orders right now</p>
        ) : (
          <div className="space-y-3">
            {activeOrders.slice(0, 5).map((order) => (
              <div
                key={order._id}
                className="flex items-center justify-between p-3 bg-(--color-base-100) rounded-lg border border-(--color-base-300)"
              >
                <div>
                  <p className="font-semibold text-sm">Order #{order._id.slice(-6).toUpperCase()}</p>
                  <p className="text-xs text-(--color-secondary)">
                    Status: <span className="capitalize font-semibold text-blue-600">{order.orderStatus}</span>
                  </p>
                </div>
                <p className="font-bold text-sm text-(--color-primary)">₹{order.billDetails?.finalAmount}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantOverview;