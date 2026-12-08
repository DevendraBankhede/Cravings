import React, { useEffect, useState } from "react";
import api from "../../config/Apiconfig";
import Loader from "../Loader";

const AdminOverview = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await api.get("/admin/overview");
        setData(res.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOverview();
  }, []);

  if (isLoading) return <Loader height="100%" width="100%" />;

  return (
    <div className="overflow-y-auto h-full p-2">
      <h2 className="text-2xl font-bold mb-6 text-(--color-base-content)">Admin Overview</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-(--color-base-200) p-4 rounded-xl border border-(--color-base-300)">
          <p className="text-(--color-secondary) text-xs font-semibold">Total Users</p>
          <p className="text-2xl font-bold mt-1">{data?.totalUsers || 0}</p>
        </div>
        <div className="bg-(--color-base-200) p-4 rounded-xl border border-(--color-base-300)">
          <p className="text-(--color-secondary) text-xs font-semibold">Restaurants</p>
          <p className="text-2xl font-bold mt-1 text-blue-600">{data?.totalRestaurants || 0}</p>
        </div>
        <div className="bg-(--color-base-200) p-4 rounded-xl border border-(--color-base-300)">
          <p className="text-(--color-secondary) text-xs font-semibold">Active Riders</p>
          <p className="text-2xl font-bold mt-1 text-purple-600">{data?.totalRiders || 0}</p>
        </div>
        <div className="bg-(--color-base-200) p-4 rounded-xl border border-(--color-base-300)">
          <p className="text-(--color-secondary) text-xs font-semibold">Total Orders</p>
          <p className="text-2xl font-bold mt-1 text-amber-600">{data?.totalOrders || 0}</p>
        </div>
        <div className="bg-(--color-base-200) p-4 rounded-xl border border-(--color-base-300)">
          <p className="text-(--color-secondary) text-xs font-semibold">Platform Revenue</p>
          <p className="text-2xl font-bold mt-1 text-green-600">₹{data?.totalRevenue || 0}</p>
        </div>
      </div>

      <div className="bg-(--color-base-200) p-5 rounded-xl border border-(--color-base-300)">
        <h3 className="font-bold text-base mb-4 text-(--color-base-content)">Recent System Orders</h3>
        {!data?.recentOrders?.length ? (
          <p className="text-(--color-secondary) text-sm">No recent orders in the system</p>
        ) : (
          <div className="space-y-3">
            {data.recentOrders.map((order) => (
              <div
                key={order._id}
                className="flex items-center justify-between p-3 bg-(--color-base-100) rounded-lg border border-(--color-base-300)"
              >
                <div>
                  <p className="font-semibold text-sm">Order #{order._id.slice(-6).toUpperCase()}</p>
                  <p className="text-xs text-(--color-secondary)">
                    {order.restaurantId?.restaurantName || "Restaurant"}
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

export default AdminOverview;