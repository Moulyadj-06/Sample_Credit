import { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, CreditCard, TrendingDown, Shield, DollarSign, Activity } from 'lucide-react';
import StatCard from '@/components/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const COLORS = ['#0F172A', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState(null);
  const [riskData, setRiskData] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [kpiRes, riskRes] = await Promise.all([
        axios.get(`${API}/analytics/overview`),
        axios.get(`${API}/analytics/risk-segmentation`)
      ]);
      
      setKpis(kpiRes.data);
      setRiskData(riskRes.data.risk_distribution);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load dashboard data');
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6" data-testid="dashboard-page">
      {/* Header */}
      <div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Credit risk analytics and insights at a glance</p>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Users"
          value={kpis?.total_users?.toLocaleString() || '0'}
          description="Active credit users"
          icon={Users}
          loading={loading}
        />
        <StatCard
          title="Total Transactions"
          value={kpis?.total_transactions?.toLocaleString() || '0'}
          description="UPI credit transactions"
          icon={Activity}
          loading={loading}
        />
        <StatCard
          title="Default Rate"
          value={`${kpis?.default_rate || 0}%`}
          description="Users at risk of default"
          icon={TrendingDown}
          loading={loading}
        />
        <StatCard
          title="Avg Utilization"
          value={`${kpis?.avg_credit_utilization || 0}%`}
          description="Credit utilization rate"
          icon={CreditCard}
          loading={loading}
        />
        <StatCard
          title="Fraud Cases"
          value={kpis?.fraud_cases?.toLocaleString() || '0'}
          description="Suspicious activities detected"
          icon={Shield}
          loading={loading}
        />
        <StatCard
          title="Total Credit"
          value={`₹${(kpis?.total_credit_extended / 1000000 || 0).toFixed(2)}M`}
          description="Credit extended to users"
          icon={DollarSign}
          loading={loading}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution */}
        <Card data-testid="risk-distribution-chart">
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {loading || riskData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                {loading ? 'Loading...' : 'No data available. Generate data first.'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={riskData}
                    dataKey="count"
                    nameKey="risk_level"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ risk_level, count }) => `${risk_level}: ${count}`}
                  >
                    {riskData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card data-testid="business-impact-card">
          <CardHeader>
            <CardTitle>Business Impact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Potential Revenue Loss</p>
                <p className="text-2xl font-bold">₹{((kpis?.total_credit_extended || 0) * (kpis?.default_rate || 0) / 100 / 1000000).toFixed(2)}M</p>
              </div>
              <TrendingDown className="h-8 w-8 text-destructive" />
            </div>
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Healthy Users</p>
                <p className="text-2xl font-bold">{((kpis?.total_users || 0) - Math.floor((kpis?.total_users || 0) * (kpis?.default_rate || 0) / 100)).toLocaleString()}</p>
              </div>
              <Users className="h-8 w-8 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Active Monitoring</p>
                <p className="text-2xl font-bold">{kpis?.fraud_cases || 0}</p>
              </div>
              <Shield className="h-8 w-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
