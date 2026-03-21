import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import { buildBackendUrl } from "../api/urlHelpers";

const ProductCard = ({ product }) => {
  const navigate = useNavigate();

  const addToCart = async () => {
    try {
      await api.post(`/cart/add?productId=${product.id}&quantity=1`);
      alert("Added to cart");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="product-card">
      <img
        src={buildBackendUrl(product.imageUrl)}
        alt={product.name}
        className="product-img"
      />

      <h3>{product.name}</h3>

      <p>₹ {product.price}</p>

      <div className="product-actions">
        <button onClick={() => navigate(`/product/${product.id}`)}>
          View
        </button>

        <button onClick={addToCart}>Add To Cart</button>
      </div>
    </div>
  );
};

export default ProductCard;
