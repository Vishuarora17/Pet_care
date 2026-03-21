import { useEffect, useState } from "react";
import api from "../api/axiosConfig";

const CategoryFilter = ({ setProducts }) => {

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const filterByCategory = async (id) => {
    try {
      const res = await api.get(`/products/category/${id}`);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="category-filter">

      <h3>Categories</h3>

      <button onClick={() => window.location.reload()}>
        All Products
      </button>

      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => filterByCategory(cat.id)}
        >
          {cat.name}
        </button>
      ))}

    </div>
  );
};

export default CategoryFilter;