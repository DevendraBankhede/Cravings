import React, { useEffect, useState } from "react";
import Loader from "../Loader";
import api from "../../config/Apiconfig";
import toast from "react-hot-toast";

const CustomerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const fetchAllOrders = async () => {
    try {
      setIsLoading(true);
      const res = await api.get("/customer/all-orders");
      setOrders(res.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unknown error occurred during fetching orders. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      setIsSubmittingReview(true);
      await api.post("/review/add", {
        orderId: selectedOrder._id,
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success("Review submitted successfully!");
      setSelectedOrder(null);
      setReviewComment("");
      fetchAllOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return <Loader height="100%" width="100%" />;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-700";
      case "accepted":
      case "preparing":
      case "ready":
      case "pickedUp":
      case "onTheWay":
      case "outForDelivery":
        return "bg-blue-100 text-blue-700";
      case "cancelled":
      case "failed":
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="overflow-y-auto h-full p-2">
      <h2 className="text-2xl font-bold mb-6 text-(--color-base-content)">My Orders</h2>
      <div className="bg-(--color-base-200) p-4 rounded-lg shadow-sm">
        {orders.length === 0 ? (
          <p className="text-center py-6 text-(--color-secondary)">No orders found yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-(--color-base-300) text-(--color-secondary)">
                  <th className="py-3 px-2">Order ID</th>
                  <th className="py-3 px-2">Amount</th>
                  <th className="py-3 px-2">Payment</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2">Date</th>
                  <th className="py-3 px-2 text-right">Action</th>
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
                    <td className="py-3 px-2 font-bold text-(--color-primary)">
                      ₹{order.billDetails?.finalAmount || 0}
                    </td>
                    <td className="py-3 px-2 capitalize text-xs">
                      {order.paymentDetails?.paymentMethod} (
                      <span
                        className={
                          order.paymentDetails?.paymentStatus === "completed"
                            ? "text-green-600 font-medium"
                            : "text-amber-600 font-medium"
                        }
                      >
                        {order.paymentDetails?.paymentStatus}
                      </span>
                      )
                    </td>
                    <td className="py-3 px-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(
                          order.orderStatus,
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-xs text-(--color-secondary)">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-3 py-1 bg-(--color-primary) text-(--color-primary-content) rounded-md text-xs font-semibold hover:opacity-90 transition"
                      >
                        Details / Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details & Review Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-(--color-base-100) max-w-lg w-full rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3 border-(--color-base-300)">
              <h3 className="text-lg font-bold">
                Order #{selectedOrder._id.slice(-6).toUpperCase()}
              </h3>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="text-sm space-y-2">
              <p>
                <strong>Status:</strong>{" "}
                <span className="capitalize font-medium">{selectedOrder.orderStatus}</span>
              </p>
              <p>
                <strong>Total Paid:</strong> ₹{selectedOrder.billDetails?.finalAmount}
              </p>
              <p>
                <strong>Delivery Address:</strong> {selectedOrder.deliveryAddress?.address},{" "}
                {selectedOrder.deliveryAddress?.city}
              </p>
            </div>

            {selectedOrder.orderStatus === "delivered" && (
              <form onSubmit={handleReviewSubmit} className="pt-4 border-t border-(--color-base-300) space-y-3">
                <h4 className="font-bold text-sm">Leave a Restaurant Review</h4>
                <div>
                  <label className="block text-xs text-(--color-secondary) mb-1">
                    Rating (1 to 5 Stars)
                  </label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-(--color-base-300) bg-(--color-base-200) text-sm"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
                    <option value={4}>⭐⭐⭐⭐ (4/5)</option>
                    <option value={3}>⭐⭐⭐ (3/5)</option>
                    <option value={2}>⭐⭐ (2/5)</option>
                    <option value={1}>⭐ (1/5)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-(--color-secondary) mb-1">Comment</label>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="How was your food & service?"
                    required
                    className="w-full p-2.5 rounded-lg border border-(--color-base-300) bg-(--color-base-200) text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="w-full py-2 bg-(--color-primary) text-(--color-primary-content) font-semibold rounded-lg text-sm"
                >
                  {isSubmittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            )}

            <button
              onClick={() => setSelectedOrder(null)}
              className="w-full py-2 bg-gray-200 text-gray-800 rounded-lg font-semibold text-sm mt-2 hover:bg-gray-300 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerOrders;