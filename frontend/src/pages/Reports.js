// Reports.js - Shows total sales, available stock, and allows printing as PDF
// The print button uses the browser's built-in print feature (saves as PDF)

import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';

function Reports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/reports');
      setReport(res.data);
    } catch (err) {
      setError('Failed to load report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="text-center py-20 text-gray-500 text-lg">Loading report...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="bg-green-100 text-green-800 p-4 rounded border border-green-300">{error}</div>
          <button
            onClick={fetchReport}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-black"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const today = new Date().toLocaleDateString('en-RW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar is hidden when printing */}
      <div className="print:hidden">
        <Navbar />
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6" id="report-content">

        {/* Report Header */}
        <div className="flex justify-between items-start mb-6 print:mb-4">
          <div>
            <h1 className="text-2xl font-bold text-green-700">Rugoma Global Tech Ltd</h1>
            <h2 className="text-xl font-semibold text-gray-700">Inventory Report</h2>
            <p className="text-gray-500 text-sm">Generated on: {today}</p>
          </div>

          {/* Print button - hidden when actually printing */}
          <button
            onClick={handlePrint}
            className="print:hidden bg-blue-600 text-white px-5 py-2 rounded hover:bg-black font-medium"
          >
            Print / Save as PDF
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded shadow p-5 text-center">
            <p className="text-gray-500 text-sm mb-1">Total Sales Revenue</p>
            <p className="text-2xl font-bold text-green-700">
              RWF {parseFloat(report.TotalSales).toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded shadow p-5 text-center">
            <p className="text-gray-500 text-sm mb-1">Total Purchases Cost</p>
            <p className="text-2xl font-bold text-green-600">
              RWF {parseFloat(report.TotalPurchases).toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded shadow p-5 text-center">
            <p className="text-gray-500 text-sm mb-1">Total Products</p>
            <p className="text-2xl font-bold text-gray-800">
              {report.StockReport.length}
            </p>
          </div>
        </div>

        {/* Stock Report Table */}
        <div className="bg-white rounded shadow overflow-x-auto">
          <h3 className="text-lg font-semibold text-gray-700 px-4 py-3 border-b">
            Product Stock Summary
          </h3>

          <table className="w-full text-left text-sm">
            <thead className="bg-green-700 text-white">
              <tr>
                <th className="px-4 py-3">Product Code</th>
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">Total In</th>
                <th className="px-4 py-3">Total Out</th>
                <th className="px-4 py-3">Available Stock</th>
                <th className="px-4 py-3">Sales Revenue</th>
              </tr>
            </thead>
            <tbody>
              {report.StockReport.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-gray-400">
                    No data available.
                  </td>
                </tr>
              ) : (
                report.StockReport.map((row, i) => (
                  <tr key={row.ProductCode} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-2 font-mono text-xs">{row.ProductCode}</td>
                    <td className="px-4 py-2">{row.ProductName}</td>
                    <td className="px-4 py-2 text-green-700 font-medium">{row.TotalIn}</td>
                    <td className="px-4 py-2 text-gray-700 font-medium">{row.TotalOut}</td>
                    <td className="px-4 py-2">
                      <span className={row.AvailableStock <= 0 ? 'text-gray-500 font-bold' : 'text-green-700 font-bold'}>
                        {row.AvailableStock}
                      </span>
                      {row.AvailableStock <= 0 && (
                        <span className="ml-2 text-xs text-gray-500">(Out of stock)</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      RWF {parseFloat(row.ProductSales).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

            {/* Totals row */}
            <tfoot className="bg-gray-100 font-semibold">
              <tr>
                <td colSpan="2" className="px-4 py-3 text-right text-gray-700">TOTALS:</td>
                <td className="px-4 py-3 text-green-700">
                  {report.StockReport.reduce((sum, r) => sum + Number(r.TotalIn), 0)}
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {report.StockReport.reduce((sum, r) => sum + Number(r.TotalOut), 0)}
                </td>
                <td className="px-4 py-3 text-green-700">
                  {report.StockReport.reduce((sum, r) => sum + Number(r.AvailableStock), 0)}
                </td>
                <td className="px-4 py-3 text-gray-700">
                  RWF {parseFloat(report.TotalSales).toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Footer shown on print */}
        <div className="mt-6 text-center text-gray-400 text-xs print:block hidden">
          Rugoma Global Tech Ltd - Inventory Management System - Confidential
        </div>
      </div>

      {/* Print styles: hide everything except the report */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #report-content, #report-content * { visibility: visible; }
          #report-content { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}</style>
    </div>
  );
}

export default Reports;
