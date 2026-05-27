// Dashboard.js - Products management page
// Inventory manager can: View all products, Add new product, Edit product name, Delete product

import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';

function Dashboard() {
  // List of products from the database
  const [products, setProducts] = useState([]);

  // Form fields for adding/editing
  const [productCode, setProductCode] = useState('');
  const [productName, setProductName] = useState('');

  // When editingProduct is set, we are in edit mode
  const [editingProduct, setEditingProduct] = useState(null);

  // Messages to show the user
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Load products when the page first opens
  useEffect(() => {
    fetchProducts();
  }, []);

  // Fetch all products from the backend
  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (err) {
      setError('Failed to load products.');
    }
  };

  // Clear the form fields
  const clearForm = () => {
    setProductCode('');
    setProductName('');
    setEditingProduct(null);
  };

  // Show a success message for 3 seconds then hide it
  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  // Handle form submit - either Add or Update
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (editingProduct) {
        // UPDATE: only the name can be changed
        await api.put(`/products/${editingProduct.ProductCode}`, { ProductName: productName });
        showMessage('Product updated successfully!');
      } else {
        // ADD: create a new product
        await api.post('/products', { ProductCode: productCode, ProductName: productName });
        showMessage('Product added successfully!');
      }
      clearForm();
      fetchProducts(); // Refresh the list
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // Fill the form with the product data for editing
  const handleEdit = (product) => {
    setEditingProduct(product);
    setProductCode(product.ProductCode);
    setProductName(product.ProductName);
    setError('');
    setMessage('');
    window.scrollTo(0, 0); // Scroll to top to see the form
  };

  // Delete a product after confirmation
  const handleDelete = async (code) => {
    if (!window.confirm(`Are you sure you want to delete product "${code}"?`)) return;

    try {
      await api.delete(`/products/${code}`);
      showMessage('Product deleted.');
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Products Management</h2>

        {/* Success message */}
        {message && (
          <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{message}</div>
        )}

        {/* Error message */}
        {error && (
          <div className="bg-green-100 text-green-800 p-3 rounded mb-4 border border-green-300">{error}</div>
        )}

        {/* Add / Edit Form */}
        <div className="bg-white rounded shadow p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h3>

          <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-gray-600 text-sm mb-1">Product Code</label>
              <input
                type="text"
                value={productCode}
                onChange={(e) => setProductCode(e.target.value.toUpperCase())}
                disabled={!!editingProduct} // Cannot change code when editing
                className="border border-gray-300 rounded px-3 py-2 w-40 focus:outline-none focus:border-green-500 disabled:bg-gray-100"
                placeholder="e.g. PRD006"
                required
              />
            </div>

            <div>
              <label className="block text-gray-600 text-sm mb-1">Product Name</label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 w-64 focus:outline-none focus:border-green-500"
                placeholder="e.g. Wireless Keyboard"
                required
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-black disabled:opacity-50"
              >
                {loading ? 'Saving...' : editingProduct ? 'Update' : 'Add Product'}
              </button>

              {editingProduct && (
                <button
                  type="button"
                  onClick={clearForm}
                  className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-green-700 text-white">
              <tr>
                <th className="px-4 py-3">Product Code</th>
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="3" className="text-center py-6 text-gray-400">
                    No products found. Add one above.
                  </td>
                </tr>
              ) : (
                products.map((product, index) => (
                  <tr
                    key={product.ProductCode}
                    className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                  >
                    <td className="px-4 py-3 font-mono text-sm">{product.ProductCode}</td>
                    <td className="px-4 py-3">{product.ProductName}</td>
                    <td className="px-4 py-3 flex gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-black"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product.ProductCode)}
                        className="bg-black text-white px-3 py-1 rounded text-sm hover:bg-gray-800"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="text-gray-400 text-sm mt-3">Total products: {products.length}</p>
      </div>
    </div>
  );
}

export default Dashboard;
