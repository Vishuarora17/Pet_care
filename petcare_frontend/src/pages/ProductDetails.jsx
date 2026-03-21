import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axiosConfig";
import { buildBackendUrl } from "../api/urlHelpers";

const ProductDetails = () => {

  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    loadProduct();
  }, []);

  const loadProduct = async () => {
    try {
      const res = await api.get(`/products/${id}`);
      setProduct(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!product) return <p>Loading...</p>;

  return (
    <div>

      <h2>{product.name}</h2>

      <img
        src={buildBackendUrl(product.imageUrl)}
        alt={product.name}
        width="300"
      />

      <p>{product.description}</p>

      <h3>₹ {product.price}</h3>

    </div>
  );
};

export default ProductDetails;
