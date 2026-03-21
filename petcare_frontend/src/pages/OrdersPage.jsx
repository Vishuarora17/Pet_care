import { useEffect, useState } from "react";
import api from "../api/axiosConfig";

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/orders");
      if (Array.isArray(res.data)) {
        setOrders(res.data);
      } else {
        setOrders([]);
        setError("Failed to fetch orders. The backend endpoint might be missing or unauthorized.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch orders. The backend endpoint might be missing or unauthorized.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-container glass-panel" style={{ maxWidth: "800px", margin: "3rem auto" }}>
      <div className="page-header" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <h2 className="page-title">My Orders</h2>
      </div>

      {loading && <div className="loading" style={{ margin: "3rem auto" }}></div>}
      {error && !loading && <div className="error">{error}</div>}

      {!loading && !error && orders.length === 0 && (
        <div className="card text-center" style={{ padding: "3rem", background: "transparent", border: "none", boxShadow: "none" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>You have no orders yet.</p>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="grid-cards" style={{ gridTemplateColumns: "1fr", gap: "1.5rem" }}>
          {orders.map((order) => (
            <div key={order.id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", paddingBottom: "1rem", borderBottom: "1px solid var(--border-subtle)" }}>
                <h3 style={{ fontSize: "1.25rem", margin: 0, color: "var(--text-primary)" }}>
                  Order #{order.id}
                </h3>
                <span className={`badge ${order.status === "DELIVERED" ? "badge-success" : "badge-info"}`}>
                  {order.status}
                </span>
              </div>

              <div style={{ marginBottom: "2rem", marginTop: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", position: "relative", margin: "0 10px" }}>
                  <div style={{ position: "absolute", top: "15px", left: "0", right: "0", height: "4px", background: "var(--border-subtle)", zIndex: 0 }}></div>
                  {[
                    { label: "Placed", status: "PLACED" },
                    { label: "Processing", status: "PROCESSING" },
                    { label: "Shipped", status: "SHIPPED" },
                    { label: "Delivered", status: "DELIVERED" },
                  ].map((step, index) => {
                    const statuses = ["PLACED", "PROCESSING", "SHIPPED", "DELIVERED"];
                    const currentIndex = statuses.indexOf(order.status);
                    const stepIndex = statuses.indexOf(step.status);
                    const isCancelled = order.status === "CANCELLED";
                    const isActive = isCancelled ? index === 0 : stepIndex <= currentIndex;

                    return (
                      <div key={step.status} style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 1, position: "relative" }}>
                        <div
                          style={{
                            width: "34px",
                            height: "34px",
                            borderRadius: "50%",
                            backgroundColor: isActive ? "var(--primary-color, #3b82f6)" : "var(--bg-card)",
                            border: isActive ? "4px solid var(--primary-color, #3b82f6)" : "4px solid var(--border-subtle)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: isActive ? "white" : "var(--text-secondary)",
                            fontWeight: "bold",
                            transition: "all 0.3s ease",
                          }}
                        >
                          {isActive ? "OK" : index + 1}
                        </div>
                        <span
                          style={{
                            marginTop: "0.5rem",
                            fontSize: "0.8rem",
                            fontWeight: isActive ? "bold" : "normal",
                            color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                          }}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {order.status === "CANCELLED" && (
                  <p style={{ textAlign: "center", color: "#ef4444", fontWeight: "bold", marginTop: "1rem" }}>
                    Order Cancelled
                  </p>
                )}
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <h4 style={{ fontSize: "1rem", marginBottom: "0.5rem", color: "var(--text-secondary)" }}>Items:</h4>
                <div style={{ display: "grid", gap: "0.5rem" }}>
                  {order.items?.map((item) => (
                    <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.95rem" }}>
                      <span>{item.product?.name} x {item.quantity}</span>
                      <span>Rs. {item.product?.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: "1rem", padding: "1rem", background: "rgba(15, 23, 42, 0.03)", borderRadius: "0.75rem" }}>
                <h4 style={{ fontSize: "1rem", marginBottom: "0.5rem", color: "var(--text-secondary)" }}>Delivery Address</h4>
                <div style={{ display: "grid", gap: "0.35rem", fontSize: "0.95rem", color: "var(--text-primary)" }}>
                  <div>{order.recipientName}</div>
                  <div>{order.deliveryPhone}</div>
                  <div>{order.deliveryAddressLine1}</div>
                  {order.deliveryAddressLine2 && <div>{order.deliveryAddressLine2}</div>}
                  <div>{order.deliveryCity}, {order.deliveryState} {order.deliveryPostalCode}</div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--border-subtle)", fontWeight: "600" }}>
                <span>Total Amount:</span>
                <span style={{ fontSize: "1.25rem", color: "var(--primary)" }}>Rs. {order.totalPrice}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default OrdersPage;
