// StockOut.js - Page for recording outgoing stock (sales)
// When the company sells products, the manager records it here

import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';

function StockOut() {
  const [products, setProducts] = useState([]);
  const [productCode, setProductCode] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [records, setRecords] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [stockMap, setStockMap] = useState({});

  useEffect(() => {
    fetchProducts();
    fetchRecords();
    fetchStock();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch {
      setError('Failed to load products.');
    }
  };

  const fetchStock = async () => {
    try {
      const res = await api.get('/reports');
      const map = {};
      res.data.StockReport.forEach((r) => { map[r.ProductCode] = r.AvailableStock; });
      setStockMap(map);
    } catch {}
  };

  const fetchRecords = async () => {
    try {
      const res = await api.get('/outgoing');
      setRecords(res.data);
    } catch {
      setError('Failed to load sales records.');
    }
  };

  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const totalPrice =
    quantity && unitPrice ? (parseFloat(quantity) * parseFloat(unitPrice)).toFixed(2) : '0.00';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/outgoing', {
        ProductCode: productCode,
        Quantity: parseInt(quantity),
        UnitPrice: parseFloat(unitPrice),
      });
      showMessage('Sale recorded successfully!');
      setProductCode('');
      setQuantity('');
      setUnitPrice('');
      fetchRecords();
      fetchStock();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record sale.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => new Date(dateStr).toLocaleString();

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Stock Out (Sales)</h2>

        {message && (
          <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{message}</div>
        )}
        {error && (
          <div className="bg-green-100 text-green-800 p-3 rounded mb-4 border border-green-300">{error}</div>
        )}

        {/* Record Sale Form */}
        <div className="bg-white rounded shadow p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Record New Sale</h3>

          <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-gray-600 text-sm mb-1">Product</label>
              <select
                value={productCode}
                onChange={(e) => setProductCode(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 w-52 focus:outline-none focus:border-green-500"
                required
              >
                <option value="">-- Select Product --</option>
                {products.map((p) => (
                  <option key={p.ProductCode} value={p.ProductCode}>
                    {p.ProductCode} - {p.ProductName} (In stock: {stockMap[p.ProductCode] ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-600 text-sm mb-1">Quantity Sold</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 w-28 focus:outline-none focus:border-green-500"
                placeholder="e.g. 3"
                required
              />
            </div>

            <div>
              <label className="block text-gray-600 text-sm mb-1">Selling Price (RWF)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 w-36 focus:outline-none focus:border-green-500"
                placeholder="e.g. 7000"
                required
              />
            </div>

            <div>
              <label className="block text-gray-600 text-sm mb-1">Total Price</label>
              <div className="border border-gray-200 bg-gray-50 rounded px-3 py-2 w-36 text-gray-700 font-semibold">
                RWF {totalPrice}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-black disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Record Sale'}
            </button>
          </form>
        </div>

        {/* Sales Records Table */}
        <div className="bg-white rounded shadow overflow-x-auto">
          <h3 className="text-lg font-semibold text-gray-700 px-4 py-3 border-b">
            Sales History
          </h3>
          <table className="w-full text-left text-sm">
            <thead className="bg-green-700 text-white">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Qty Sold</th>
                <th className="px-4 py-3">Unit Price</th>
                <th className="px-4 py-3">Total Price</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-gray-400">
                    No sales records yet.
                  </td>
                </tr>
              ) : (
                records.map((r, i) => (
                  <tr key={r.Id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-2">{i + 1}</td>
                    <td className="px-4 py-2">
                      <span className="font-mono text-xs text-gray-500">{r.ProductCode}</span>
                      <br />
                      {r.ProductName}
                    </td>
                    <td className="px-4 py-2">{formatDate(r.DateTime)}</td>
                    <td className="px-4 py-2">{r.Quantity}</td>
                    <td className="px-4 py-2">RWF {parseFloat(r.UnitPrice).toLocaleString()}</td>
                    <td className="px-4 py-2 font-semibold text-green-700">
                      RWF {parseFloat(r.TotalPrice).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default StockOut;
