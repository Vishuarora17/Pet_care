import React, { useState, useEffect } from "react";
import api from "../api/axiosConfig";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AdminMarketplace = () => {
  const [activeTab, setActiveTab] = useState("orders");
  
  // Orders State
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  // Products State
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    categoryId: "",
    imageUrl: ""
  });
  const [addingProduct, setAddingProduct] = useState(false);

  // Categories State
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);

  useEffect(() => {
    if (activeTab === "orders") {
      fetchOrders();
    } else if (activeTab === "products") {
      fetchProducts();
      fetchCategories(); // Needed for the product creation dropdown
    } else if (activeTab === "categories") {
      fetchCategories();
    }
  }, [activeTab]);

  // --- Orders API ---
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get("/orders/all");
      setOrders(res.data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status?status=${newStatus}`);
      toast.success(`Order #${orderId} status updated to ${newStatus}`);
      fetchOrders(); // Refresh the list
    } catch (err) {
      console.error("Failed to update status", err);
      toast.error("Failed to update order status");
    }
  };

  // --- Categories API ---
  const fetchCategories = async () => {
    setCategoriesLoading(true);
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      toast.error("Failed to load categories");
    } finally {
      setCategoriesLoading(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      toast.warn("Category name is required");
      return;
    }
    setAddingCategory(true);
    try {
      const res = await api.post("/categories", { name: newCategoryName });
      toast.success("Category added successfully");
      setNewCategoryName("");
      setCategories([...categories, res.data]);
    } catch (err) {
      console.error("Failed to add category:", err);
      toast.error("Failed to add category");
    } finally {
      setAddingCategory(false);
    }
  };

  // --- Products API ---
  const fetchProducts = async () => {
    setProductsLoading(true);
    try {
      const res = await api.get("/products");
      setProducts(res.data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      toast.error("Failed to load products");
    } finally {
      setProductsLoading(false);
    }
  };

  const handleProductChange = (e) => {
    setNewProduct({ ...newProduct, [e.target.name]: e.target.value });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setAddingProduct(true);
    try {
      const payload = {
        name: newProduct.name,
        description: newProduct.description,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock),
        categoryId: parseInt(newProduct.categoryId),
        imageUrl: newProduct.imageUrl
      };
      const res = await api.post("/admin/products", payload);
      toast.success("Product added successfully");
      setNewProduct({ name: "", description: "", price: "", stock: "", categoryId: "", imageUrl: "" });
      setProducts([...products, res.data]);
    } catch (err) {
      console.error("Failed to add product:", err);
      toast.error("Failed to add product");
    } finally {
      setAddingProduct(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/admin/products/${id}`);
      toast.success("Product deleted successfully");
      setProducts(products.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Failed to delete product:", err);
      toast.error("Failed to delete product");
    }
  };

  return (
    <main className="page-container glass-panel" style={{ maxWidth: '1200px', margin: '3rem auto' }}>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="page-header" style={{ borderBottom: '1px solid var(--border-subtle)', marginBottom: '2rem' }}>
        <h2 className="page-title">⚙️ Marketplace Management</h2>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '2px solid var(--border-subtle)', marginBottom: '2rem' }}>
        <button 
          onClick={() => setActiveTab("orders")}
          style={{ 
            padding: '1rem 2rem', 
            background: 'none', 
            border: 'none', 
            borderBottom: activeTab === "orders" ? '3px solid var(--primary-color)' : '3px solid transparent',
            color: activeTab === "orders" ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: activeTab === "orders" ? 'bold' : 'normal',
            cursor: 'pointer',
            fontSize: '1.1rem'
          }}
        >
          📦 Manage Orders
        </button>
        <button 
          onClick={() => setActiveTab("products")}
          style={{ 
            padding: '1rem 2rem', 
            background: 'none', 
            border: 'none', 
            borderBottom: activeTab === "products" ? '3px solid var(--primary-color)' : '3px solid transparent',
            color: activeTab === "products" ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: activeTab === "products" ? 'bold' : 'normal',
            cursor: 'pointer',
            fontSize: '1.1rem'
          }}
        >
          🏷️ Manage Products
        </button>
        <button 
          onClick={() => setActiveTab("categories")}
          style={{ 
            padding: '1rem 2rem', 
            background: 'none', 
            border: 'none', 
            borderBottom: activeTab === "categories" ? '3px solid var(--primary-color)' : '3px solid transparent',
            color: activeTab === "categories" ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: activeTab === "categories" ? 'bold' : 'normal',
            cursor: 'pointer',
            fontSize: '1.1rem'
          }}
        >
          📁 Manage Categories
        </button>
      </div>

      {/* Content based on Active Tab */}
      
      {/* ---------------- ORDERS TAB ---------------- */}
      {activeTab === "orders" && (
        <div>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Customer Orders</h3>
          {loading ? (
             <div className="loading" style={{ margin: '3rem auto' }}></div>
          ) : orders.length === 0 ? (
             <p style={{ color: 'var(--text-secondary)' }}>No orders found in the system.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '1rem' }}>Order ID</th>
                    <th style={{ padding: '1rem' }}>Date</th>
                    <th style={{ padding: '1rem' }}>Total</th>
                    <th style={{ padding: '1rem' }}>Current Status</th>
                    <th style={{ padding: '1rem' }}>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '1rem', fontWeight: 'bold' }}>#{order.id}</td>
                      <td style={{ padding: '1rem' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem' }}>₹{order.totalPrice}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '1rem',
                          fontSize: '0.85rem',
                          fontWeight: 'bold',
                          backgroundColor: order.status === 'DELIVERED' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                          color: order.status === 'DELIVERED' ? '#166534' : '#1e40af'
                        }}>
                          {order.status}
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                         <select 
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            style={{ 
                              padding: '0.5rem', 
                              borderRadius: '0.5rem', 
                              border: '1px solid var(--border-subtle)',
                              background: 'var(--bg-card)'
                            }}
                         >
                            <option value="PLACED">Placed</option>
                            <option value="PROCESSING">Processing</option>
                            <option value="SHIPPED">Shipped</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELLED">Cancelled</option>
                         </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ---------------- PRODUCTS TAB ---------------- */}
      {activeTab === "products" && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
            {/* Add Product Form */}
            <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--border-subtle)' }}>
              <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Add New Product</h3>
              <form onSubmit={handleAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <input 
                  type="text" 
                  name="name" 
                  placeholder="Product Name" 
                  required 
                  value={newProduct.name} 
                  onChange={handleProductChange} 
                  className="input-field" 
                />
                <textarea 
                  name="description" 
                  placeholder="Product Description" 
                  required 
                  value={newProduct.description} 
                  onChange={handleProductChange} 
                  className="input-field" 
                  rows="3"
                ></textarea>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <input 
                    type="number" 
                    name="price" 
                    placeholder="Price (₹)" 
                    required 
                    min="0" 
                    step="0.01"
                    value={newProduct.price} 
                    onChange={handleProductChange} 
                    className="input-field" 
                  />
                  <input 
                    type="number" 
                    name="stock" 
                    placeholder="Stock Qty" 
                    required 
                    min="0"
                    value={newProduct.stock} 
                    onChange={handleProductChange} 
                    className="input-field" 
                  />
                </div>
                <select 
                  name="categoryId" 
                  required 
                  value={newProduct.categoryId} 
                  onChange={handleProductChange} 
                  className="input-field"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                <input 
                  type="url" 
                  name="imageUrl" 
                  placeholder="Image URL" 
                  required 
                  value={newProduct.imageUrl} 
                  onChange={handleProductChange} 
                  className="input-field" 
                />
                <button type="submit" disabled={addingProduct} className="primary-button" style={{ marginTop: '0.5rem' }}>
                  {addingProduct ? "Adding..." : "Add Product"}
                </button>
              </form>
            </div>

            {/* Product List Table */}
            <div>
              <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Existing Products</h3>
              {productsLoading ? (
                 <div className="loading" style={{ margin: '2rem auto' }}></div>
              ) : products.length === 0 ? (
                 <p style={{ color: 'var(--text-secondary)' }}>No products found.</p>
              ) : (
                <div style={{ overflowX: 'auto', maxHeight: '600px', overflowY: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-panel)', zIndex: 1 }}>
                      <tr style={{ borderBottom: '2px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                        <th style={{ padding: '1rem' }}>ID</th>
                        <th style={{ padding: '1rem' }}>Image</th>
                        <th style={{ padding: '1rem' }}>Name</th>
                        <th style={{ padding: '1rem' }}>Price</th>
                        <th style={{ padding: '1rem' }}>Stock</th>
                        <th style={{ padding: '1rem' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(product => (
                        <tr key={product.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          <td style={{ padding: '0.75rem 1rem' }}>{product.id}</td>
                          <td style={{ padding: '0.75rem 1rem' }}>
                            <img src={product.imageUrl} alt={product.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '0.5rem' }} />
                          </td>
                          <td style={{ padding: '0.75rem 1rem' }}>{product.name}</td>
                          <td style={{ padding: '0.75rem 1rem' }}>₹{product.price}</td>
                          <td style={{ padding: '0.75rem 1rem' }}>
                            <span style={{ color: product.stock > 10 ? 'var(--success-color)' : 'var(--error-color)' }}>
                               {product.stock}
                            </span>
                          </td>
                          <td style={{ padding: '0.75rem 1rem' }}>
                             <button 
                                onClick={() => handleDeleteProduct(product.id)}
                                style={{
                                  padding: '0.4rem 0.8rem',
                                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                  color: 'var(--error-color)',
                                  border: '1px solid rgba(239, 68, 68, 0.2)',
                                  borderRadius: '0.5rem',
                                  cursor: 'pointer'
                                }}
                             >
                               Delete
                             </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ---------------- CATEGORIES TAB ---------------- */}
      {activeTab === "categories" && (
         <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
            {/* Add Category Form */}
            <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--border-subtle)', height: 'fit-content' }}>
               <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Add Category</h3>
               <form onSubmit={handleAddCategory} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <input 
                    type="text" 
                    placeholder="Category Name" 
                    required 
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="input-field" 
                  />
                  <button type="submit" disabled={addingCategory} className="primary-button">
                    {addingCategory ? "Adding..." : "Add Category"}
                  </button>
               </form>
            </div>

            {/* Category List */}
            <div>
              <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Existing Categories</h3>
              {categoriesLoading ? (
                 <div className="loading" style={{ margin: '2rem auto' }}></div>
              ) : categories.length === 0 ? (
                 <p style={{ color: 'var(--text-secondary)' }}>No categories found.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ minWidth: '400px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                        <th style={{ padding: '1rem' }}>ID</th>
                        <th style={{ padding: '1rem' }}>Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map(category => (
                        <tr key={category.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          <td style={{ padding: '1rem' }}>{category.id}</td>
                          <td style={{ padding: '1rem', fontWeight: 'bold' }}>{category.name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
         </div>
      )}

    </main>
  );
};

export default AdminMarketplace;
