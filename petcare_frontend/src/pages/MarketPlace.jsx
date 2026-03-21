import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import { buildBackendUrl } from "../api/urlHelpers";

const Marketplace = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Load products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get("/products");
        setProducts(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Add product to cart
  const addToCart = async (productId) => {
    try {
      await api.post("/cart/add", null, {
        params: {
          productId: productId,
          quantity: 1
        }
      });

      alert("Product added to cart!");
    } catch (err) {
      console.error(err);
      alert("Failed to add product to cart");
    }
  };

  return (
    <main className="page-container">
      <div className="page-header" style={{ borderBottom: 'none' }}>
        <h1 className="page-title">PetCare Marketplace</h1>
      </div>

      {loading && <div className="loading"></div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && (
        <div className="products-grid">
          {products.map((p) => (
            <div key={p.id} className="product-card">

              <img
                src={buildBackendUrl(p.imageUrl)}
                alt={p.name}
                className="product-image"
              />

              <div className="product-name">{p.name}</div>

              <div className="product-price">₹ {p.price}</div>

              <div className="product-buttons">

                <button
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => addToCart(p.id)}
                >
                  Add To Cart
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={() => navigate(`/product/${p.id}`)}
                >
                  View
                </button>

              </div>

            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default Marketplace;
