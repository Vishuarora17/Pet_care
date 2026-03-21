import { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import api from "../api/axiosConfig";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
const DELIVERY_ADDRESS_STORAGE_KEY = "checkoutDeliveryAddress";

const emptyAddress = {
  recipientName: "",
  phoneNumber: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
};

const CartPage = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deliveryAddress, setDeliveryAddress] = useState(emptyAddress);
  const [error, setError] = useState("");
  const [cartError, setCartError] = useState("");

  useEffect(() => {
    loadCart();
    loadSavedAddress();
  }, []);

  const loadCart = async () => {
    try {
      setCartError("");
      const res = await api.get("/cart");
      setCart(res.data || { items: [] });
    } catch (err) {
      console.error("Failed to load cart", err);
      setCart({ items: [] });
      setCartError("Unable to load your cart right now.");
    } finally {
      setLoading(false);
    }
  };

  const loadSavedAddress = async () => {
    try {
      const savedLocalAddress = localStorage.getItem(DELIVERY_ADDRESS_STORAGE_KEY);
      if (savedLocalAddress) {
        setDeliveryAddress(JSON.parse(savedLocalAddress));
      }

      const res = await api.get("/orders/delivery-address");
      setDeliveryAddress((current) => ({
        ...current,
        ...res.data,
      }));
    } catch (err) {
      console.error("Failed to load saved delivery address", err);
    }
  };

  const updateAddress = (field, value) => {
    setDeliveryAddress((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const removeItem = async (id) => {
    try {
      await api.delete(`/cart/item/${id}`);
      loadCart();
    } catch (err) {
      console.error("Failed to remove item", err);
    }
  };

  const checkout = async () => {
    try {
      setError("");

      if (
        !deliveryAddress.recipientName ||
        !deliveryAddress.phoneNumber ||
        !deliveryAddress.addressLine1 ||
        !deliveryAddress.city ||
        !deliveryAddress.state ||
        !deliveryAddress.postalCode
      ) {
        setError("Please complete the delivery address before paying.");
        return;
      }

      localStorage.setItem(
        DELIVERY_ADDRESS_STORAGE_KEY,
        JSON.stringify(deliveryAddress)
      );

      const stripe = await stripePromise;
      const res = await api.post("/payment/checkout");

      if (typeof res.data === "string" && res.data.startsWith("http")) {
        window.location.href = res.data;
        return;
      }

      const sessionId = res.data.id || res.data.sessionId;
      if (sessionId) {
        await stripe.redirectToCheckout({ sessionId });
        return;
      }

      throw new Error("Invalid response from server");
    } catch (err) {
      console.error("Payment failed", err);
      setError("Payment failed");
    }
  };

  return (
    <main className="page-container" style={{ maxWidth: "900px" }}>
      <div className="page-header" style={{ borderBottom: "none" }}>
        <h2 className="page-title">Your Cart</h2>
      </div>

      {loading && <div className="loading"></div>}
      {!loading && cartError && <div className="error">{cartError}</div>}

      {!loading && (!cart || !Array.isArray(cart.items) || cart.items.length === 0) && (
        <div className="card text-center" style={{ padding: "3rem" }}>
          <p>Your cart is empty.</p>
        </div>
      )}

      {!loading && Array.isArray(cart?.items) && cart.items.length > 0 && (
        <div style={{ display: "grid", gap: "1.5rem" }}>
          <div className="card">
            <h3 style={{ marginBottom: "1rem" }}>Delivery Address</h3>
            {error && <div className="error" style={{ marginBottom: "1rem" }}>{error}</div>}
            <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
              <input value={deliveryAddress.recipientName} onChange={(e) => updateAddress("recipientName", e.target.value)} placeholder="Recipient name" />
              <input value={deliveryAddress.phoneNumber} onChange={(e) => updateAddress("phoneNumber", e.target.value)} placeholder="Phone number" />
              <input value={deliveryAddress.addressLine1} onChange={(e) => updateAddress("addressLine1", e.target.value)} placeholder="Address line 1" style={{ gridColumn: "1 / -1" }} />
              <input value={deliveryAddress.addressLine2} onChange={(e) => updateAddress("addressLine2", e.target.value)} placeholder="Address line 2 (optional)" style={{ gridColumn: "1 / -1" }} />
              <input value={deliveryAddress.city} onChange={(e) => updateAddress("city", e.target.value)} placeholder="City" />
              <input value={deliveryAddress.state} onChange={(e) => updateAddress("state", e.target.value)} placeholder="State" />
              <input value={deliveryAddress.postalCode} onChange={(e) => updateAddress("postalCode", e.target.value)} placeholder="Postal code" />
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: "1rem" }}>Items</h3>
            <div style={{ display: "grid", gap: "1rem" }}>
              {cart.items.map((item) => (
                <div key={item.id} style={{ border: "1px solid var(--border-subtle)", borderRadius: "12px", padding: "1rem" }}>
                  <h4 style={{ marginBottom: "0.5rem" }}>{item.product.name}</h4>
                  <p>Quantity: {item.quantity}</p>
                  <p>Price: Rs. {item.product.price}</p>
                  <button className="btn btn-danger" onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div style={{ marginTop: "1.5rem", display: "flex", justifyContent: "flex-end" }}>
              <button className="btn btn-primary" onClick={checkout}>
                Checkout and Pay
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default CartPage;
