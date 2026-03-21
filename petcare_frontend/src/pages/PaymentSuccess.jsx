import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";

const DELIVERY_ADDRESS_STORAGE_KEY = "checkoutDeliveryAddress";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState("processing");
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const completeOrder = async () => {
      try {
        const savedAddress = localStorage.getItem(DELIVERY_ADDRESS_STORAGE_KEY);
        const payload = savedAddress ? JSON.parse(savedAddress) : null;

        await api.post("/orders/checkout", payload);
        localStorage.removeItem(DELIVERY_ADDRESS_STORAGE_KEY);
        setStatus("success");
      } catch (err) {
        console.error("Failed to complete order after payment", err);
        setStatus("error");
      }
    };

    completeOrder();
  }, []);

  return (
    <main className="page-container glass-panel" style={{ maxWidth: "600px", margin: "4rem auto", textAlign: "center" }}>
      <div style={{ padding: "3rem 2rem" }}>
        {status === "processing" && (
          <div>
            <div className="loading" style={{ margin: "0 auto 2rem" }}></div>
            <h2 className="page-title">Confirming your payment...</h2>
            <p style={{ color: "var(--text-secondary)" }}>Please wait while we secure your order.</p>
          </div>
        )}

        {status === "success" && (
          <div>
            <div style={{ fontSize: "4rem", marginBottom: "1rem", color: "var(--success-color, #22c55e)" }}>Order placed</div>
            <h2 className="page-title" style={{ color: "var(--success-color, #22c55e)" }}>Payment Successful!</h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: "2rem", fontSize: "1.1rem" }}>
              Your order has been placed successfully. Thank you for shopping with us!
            </p>
            <button
              className="btn btn-primary"
              onClick={() => navigate("/orders")}
              style={{ padding: "0.75rem 2rem", fontSize: "1.1rem" }}
            >
              View My Orders
            </button>
          </div>
        )}

        {status === "error" && (
          <div>
            <div style={{ fontSize: "4rem", marginBottom: "1rem", color: "var(--danger-color, #ef4444)" }}>Order issue</div>
            <h2 className="page-title" style={{ color: "var(--danger-color, #ef4444)" }}>Something went wrong</h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: "2rem", fontSize: "1.1rem" }}>
              We received your payment, but had trouble creating your order. Please contact support.
            </p>
            <button
              className="btn btn-primary"
              onClick={() => navigate("/dashboard")}
              style={{ padding: "0.75rem 2rem", fontSize: "1.1rem" }}
            >
              Return to Dashboard
            </button>
          </div>
        )}
      </div>
    </main>
  );
};

export default PaymentSuccess;
