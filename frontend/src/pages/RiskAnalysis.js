import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { toast } from 'sonner';
import { Search } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function RiskAnalysis() {
  const [loading, setLoading] = useState(true);
  const [riskData, setRiskData] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/analytics/risk-segmentation`);
      setRiskData(response.data.risk_distribution);
      setUsers(response.data.user_details);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching risk data:', error);
      toast.error('Failed to load risk analysis');
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.user_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRiskBadgeClass = (level) => {
    if (level === 'high') return 'risk-high';
    if (level === 'medium') return 'risk-medium';
    return 'risk-low';
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6" data-testid="risk-analysis-page">
      {/* Header */}
      <div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Risk Analysis</h1>
        <p className="text-muted-foreground mt-2">User segmentation and risk assessment</p>
      </div>

      {/* Risk Distribution Chart */}
      <Card data-testid="risk-distribution-bar-chart">
        <CardHeader>
          <CardTitle>Risk Level Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {loading || riskData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              {loading ? 'Loading...' : 'No data available'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={riskData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="risk_level" />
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
                <Bar dataKey="count" fill="#0F172A" name="Number of Users" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* User List */}
      <Card data-testid="user-risk-list-card">
        <CardHeader>
          <CardTitle>User Risk Profiles</CardTitle>
          <div className="mt-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                data-testid="search-users-input"
                type="text"
                placeholder="Search by name or user ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading users...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm ? 'No users found matching your search' : 'No data available'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="users-risk-table">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 font-medium">User</th>
                    <th className="text-left p-3 font-medium">Risk Level</th>
                    <th className="text-left p-3 font-medium">Risk Score</th>
                    <th className="text-left p-3 font-medium">Default Prob</th>
                    <th className="text-left p-3 font-medium">Credit Limit</th>
                    <th className="text-left p-3 font-medium">Utilization</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.slice(0, 50).map((user, index) => (
                    <tr key={index} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">{user.user_id.slice(0, 8)}...</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <Badge className={getRiskBadgeClass(user.risk_level)}>
                          {user.risk_level.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono">{user.risk_score.toFixed(2)}</td>
                      <td className="p-3 font-mono">{(user.default_probability * 100).toFixed(1)}%</td>
                      <td className="p-3 font-mono">₹{user.credit_limit.toLocaleString()}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full ${user.utilization_rate > 0.8 ? 'bg-destructive' : user.utilization_rate > 0.6 ? 'bg-amber-500' : 'bg-green-500'}`}
                              style={{ width: `${user.utilization_rate * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-mono">{(user.utilization_rate * 100).toFixed(0)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length > 50 && (
                <p className="text-center text-sm text-muted-foreground mt-4">
                  Showing 50 of {filteredUsers.length} users
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
