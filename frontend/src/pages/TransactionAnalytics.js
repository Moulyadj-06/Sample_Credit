import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const COLORS = ['#0F172A', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

export default function TransactionAnalytics() {
  const [loading, setLoading] = useState(true);
  const [hourlyData, setHourlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [deviceData, setDeviceData] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/analytics/transaction-patterns`);
      setHourlyData(response.data.hourly_distribution);
      setCategoryData(response.data.category_distribution);
      setDeviceData(response.data.device_distribution);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching transaction data:', error);
      toast.error('Failed to load transaction analytics');
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6" data-testid="transaction-analytics-page">
      {/* Header */}
      <div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Transaction Analytics</h1>
        <p className="text-muted-foreground mt-2">Deep dive into spending patterns and behavior</p>
      </div>

      {/* Hourly Distribution */}
      <Card data-testid="hourly-distribution-chart">
        <CardHeader>
          <CardTitle>Transaction Volume by Hour</CardTitle>
        </CardHeader>
        <CardContent>
          {loading || hourlyData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              {loading ? 'Loading...' : 'No data available'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" label={{ value: 'Hour of Day', position: 'insideBottom', offset: -5 }} />
                <YAxis label={{ value: 'Transaction Count', angle: -90, position: 'insideLeft' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
                <Bar dataKey="count" fill="#3B82F6" name="Transactions" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <Card data-testid="category-distribution-chart">
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {loading || categoryData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                {loading ? 'Loading...' : 'No data available'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="count"
                    nameKey="merchant_category"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ merchant_category, count }) => `${merchant_category}: ${count}`}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Device Distribution */}
        <Card data-testid="device-distribution-chart">
          <CardHeader>
            <CardTitle>Transactions by Device</CardTitle>
          </CardHeader>
          <CardContent>
            {loading || deviceData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                {loading ? 'Loading...' : 'No data available'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={deviceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="device_type" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="count" fill="#10B981" name="Transactions" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Category Amount Table */}
      <Card data-testid="category-amount-table">
        <CardHeader>
          <CardTitle>Category-wise Spending Details</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : categoryData.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No data available</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="category-spending-table">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 font-medium">Category</th>
                    <th className="text-left p-3 font-medium">Transactions</th>
                    <th className="text-left p-3 font-medium">Total Amount</th>
                    <th className="text-left p-3 font-medium">Avg Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryData.map((cat, index) => (
                    <tr key={index} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="font-medium">{cat.merchant_category}</span>
                        </div>
                      </td>
                      <td className="p-3 font-mono">{cat.count.toLocaleString()}</td>
                      <td className="p-3 font-mono">₹{cat.total_amount.toLocaleString(undefined, {maximumFractionDigits: 2})}</td>
                      <td className="p-3 font-mono">₹{(cat.total_amount / cat.count).toLocaleString(undefined, {maximumFractionDigits: 2})}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
