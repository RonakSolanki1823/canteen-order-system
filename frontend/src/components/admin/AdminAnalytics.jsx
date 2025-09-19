// frontend/src/pages/AdminAnalytics.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";

export default function AdminAnalytics() {
  const [ordersSummary, setOrdersSummary] = useState(null);
  const [dailyBreakdown, setDailyBreakdown] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const COLORS = {
    completed: '#10B981', // A deeper green for completed
    cancelled: '#EF4444', // A stronger red for cancelled
    total: '#3B82F6' // A vibrant blue for total
  };

  useEffect(() => {
    const fetchOrdersSummary = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await axios.get("http://localhost:3000/api/analytics/orders-summary");
        
        if (response.data.success) {
          setOrdersSummary(response.data.data.summary);
          setDailyBreakdown(response.data.data.dailyBreakdown);
          setRecentOrders(response.data.data.recentOrders);
        } else {
          setError("Failed to fetch orders data");
        }
      } catch (error) {
        console.error('Error fetching orders summary:', error);
        setError("Failed to load analytics data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrdersSummary();
  }, []);

  if (loading) {
    return (
      <div className="p-6 md:p-8 min-h-screen bg-gray-50">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">Admin Analytics Dashboard</h1>
          <p className="text-gray-600 text-base md:text-lg">Comprehensive overview of your canteen's order system</p>
        </div>
        <div className="flex justify-center items-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
            <div className="text-xl font-medium text-gray-700">Loading analytics data...</div>
            <div className="text-sm text-gray-500 mt-2">Please wait while we fetch your data</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 md:p-8 min-h-screen bg-gray-50">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">Admin Analytics Dashboard</h1>
          <p className="text-gray-600 text-base md:text-lg">Comprehensive overview of your canteen's order system</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 md:p-8 text-center">
          <div className="text-red-600 text-xl md:text-2xl font-semibold mb-2">⚠️ Error Loading Data</div>
          <div className="text-red-700 text-base md:text-lg">{error}</div>
          <div className="text-red-600 text-sm mt-2">Please refresh the page or try again later</div>
        </div>
      </div>
    );
  }

  // Prepare data for pie chart
  const pieChartData = ordersSummary ? [
    { 
      name: 'Completed', 
      value: parseInt(ordersSummary.total_completed) || 0, 
      color: COLORS.completed 
    },
    { 
      name: 'Cancelled', 
      value: parseInt(ordersSummary.total_cancelled) || 0, 
      color: COLORS.cancelled 
    }
  ] : [];

  return (
    <div className="p-6 md:p-8 min-h-screen bg-gray-50">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">Admin Analytics Dashboard</h1>
        <p className="text-gray-600 text-base md:text-lg">Comprehensive overview of your canteen's order system</p>
      </div>
      <br />
      {/* Summary Cards */}
      {ordersSummary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Added flex and space-x-4 for better spacing between elements on the card */}
          <div className="bg-white shadow-xl p-6 rounded-2xl border border-gray-100 flex flex-col items-start transform transition-transform duration-300 hover:scale-105">
            <div className="flex items-center justify-between w-full mb-4">
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Completed Orders</p>
              <div className="p-2 rounded-full bg-green-100">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-4xl font-extrabold text-green-600 mt-auto">{ordersSummary.total_completed}</p>
          </div>
          
          <div className="bg-white shadow-xl p-6 rounded-2xl border border-gray-100 flex flex-col items-start transform transition-transform duration-300 hover:scale-105">
            <div className="flex items-center justify-between w-full mb-4">
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Cancelled Orders</p>
              <div className="p-2 rounded-full bg-red-100">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-4xl font-extrabold text-red-600 mt-auto">{ordersSummary.total_cancelled}</p>
          </div>
          
          <div className="bg-white shadow-xl p-6 rounded-2xl border border-gray-100 flex flex-col items-start transform transition-transform duration-300 hover:scale-105">
            <div className="flex items-center justify-between w-full mb-4">
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Total Orders</p>
              <div className="p-2 rounded-full bg-blue-100">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <p className="text-4xl font-extrabold text-blue-600 mt-auto">{ordersSummary.total_orders}</p>
          </div>
        </div>
      )}
      
      {/* Horizontal divider line added below the summary cards */}
      <hr className="my-8 border-gray-200" />

      <br />

      {/* Daily Orders Breakdown - Bar Chart */}
      <div className="bg-white shadow-xl p-6 rounded-2xl border border-gray-100 mb-8">
        <div className="mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">Daily Orders Breakdown</h2>
          <p className="text-gray-600 text-sm md:text-base">Order trends over the last 30 days</p>
        </div>
        {dailyBreakdown.length > 0 ? (
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyBreakdown} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 10, fill: '#666' }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                  stroke="#ddd"
                />
                <YAxis 
                  tick={{ fontSize: 10, fill: '#666' }}
                  stroke="#ddd"
                />
                <Tooltip 
                  labelFormatter={(value) => `Date: ${value}`}
                  formatter={(value, name) => [value, name === 'completed_orders' ? 'Completed' : name === 'cancelled_orders' ? 'Cancelled' : 'Total']}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                  itemStyle={{ color: '#333' }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconSize={10}
                />
                <Bar dataKey="completed_orders" fill={COLORS.completed} name="Completed Orders" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cancelled_orders" fill={COLORS.cancelled} name="Cancelled Orders" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-12">
            <div className="text-xl font-medium mb-2">No order data available</div>
            <div className="text-base">Orders will appear here once they are placed</div>
          </div>
        )}
      </div>

      {/* Horizontal divider line added below the daily orders chart */}
      <hr className="my-8 border-gray-200" />

      <br />

      {/* Order Status Distribution - Pie Chart */}
      <div className="bg-white shadow-xl p-6 rounded-2xl border border-gray-100 mb-8">
        <div className="mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">Order Status Distribution</h2>
          <p className="text-gray-600 text-sm md:text-base">Visual breakdown of completed vs cancelled orders</p>
        </div>
        {pieChartData.length > 0 && pieChartData.some(item => item.value > 0) ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="flex justify-center">
              <div className="h-[300px] w-full max-w-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(1)}%)`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => [value, 'Orders']}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                      itemStyle={{ color: '#333' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="flex flex-col justify-center space-y-4">
              {pieChartData.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between p-4 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200">
                  <div className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded-full mr-3 shadow-sm" 
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="font-semibold text-base text-gray-900">{item.name} Orders</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-2xl text-gray-900">{item.value}</div>
                    <div className="text-xs text-gray-600 font-medium">
                      {ordersSummary && ordersSummary.total_orders > 0 ? 
                        ((item.value / parseInt(ordersSummary.total_orders)) * 100).toFixed(1) + '%' 
                        : '0%'
                      }
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-12">
            <div className="text-xl font-medium mb-2">No order data available</div>
            <div className="text-base">Order statistics will appear here once orders are placed</div>
          </div>
        )}
      </div>

      {/* Horizontal divider line added below the pie chart */}
      <hr className="my-8 border-gray-200" />
      <br />

      {/* Recent Orders */}
      {recentOrders.length > 0 && (
        <div className="bg-white shadow-xl p-6 rounded-2xl border border-gray-100">
          <div className="mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">Recent Orders</h2>
            <p className="text-gray-600 text-sm md:text-base">Latest order activity and details</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Order ID</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Items</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentOrders.map((order, index) => (
                  <tr key={order.orderid} className={`hover:bg-gray-50 transition-colors duration-200`}>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      #{order.orderid}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-800">
                      {order.customer_name}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-bold rounded-full ${
                        order.status === 'Completed' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                      ₹{parseFloat(order.total_amount || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                      {order.order_date ? new Date(order.order_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 max-w-[200px] truncate">
                      {order.items || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}