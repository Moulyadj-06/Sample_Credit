import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function CreditRecommendations() {
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/analytics/credit-recommendations`);
      setRecommendations(response.data.recommendations);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      toast.error('Failed to load credit recommendations');
      setLoading(false);
    }
  };

  const getActionIcon = (action) => {
    if (action === 'Increase') return <ArrowUp className="h-4 w-4 text-green-600" />;
    if (action === 'Decrease') return <ArrowDown className="h-4 w-4 text-destructive" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  const getRiskBadgeClass = (level) => {
    if (level === 'high') return 'risk-high';
    if (level === 'medium') return 'risk-medium';
    return 'risk-low';
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6" data-testid="credit-recommendations-page">
      {/* Header */}
      <div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Credit Limit Recommendations</h1>
        <p className="text-muted-foreground mt-2">Dynamic credit limit adjustments based on user behavior</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Increase Recommended</p>
                <p className="text-2xl font-bold text-green-600">
                  {recommendations.filter(r => r.action === 'Increase').length}
                </p>
              </div>
              <ArrowUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Decrease Recommended</p>
                <p className="text-2xl font-bold text-destructive">
                  {recommendations.filter(r => r.action === 'Decrease').length}
                </p>
              </div>
              <ArrowDown className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Recommendations</p>
                <p className="text-2xl font-bold">{recommendations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations Table */}
      <Card data-testid="recommendations-table-card">
        <CardHeader>
          <CardTitle>Detailed Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading recommendations...</div>
          ) : recommendations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No recommendations available</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="recommendations-table">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 font-medium">User</th>
                    <th className="text-left p-3 font-medium">Risk Level</th>
                    <th className="text-left p-3 font-medium">Current Limit</th>
                    <th className="text-left p-3 font-medium">Recommended</th>
                    <th className="text-left p-3 font-medium">Change</th>
                    <th className="text-left p-3 font-medium">Action</th>
                    <th className="text-left p-3 font-medium">Payment History</th>
                  </tr>
                </thead>
                <tbody>
                  {recommendations.slice(0, 50).map((rec, index) => (
                    <tr key={index} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{rec.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">{rec.user_id.slice(0, 8)}...</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <Badge className={getRiskBadgeClass(rec.risk_level)}>
                          {rec.risk_level.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="p-3 font-mono">₹{rec.credit_limit.toLocaleString()}</td>
                      <td className="p-3 font-mono">₹{rec.recommended_limit.toLocaleString()}</td>
                      <td className="p-3">
                        <span
                          className={`font-mono font-medium ${
                            rec.limit_change > 0 ? 'text-green-600' : 'text-destructive'
                          }`}
                        >
                          {rec.limit_change > 0 ? '+' : ''}₹{Math.abs(rec.limit_change).toLocaleString()}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {getActionIcon(rec.action)}
                          <span className="font-medium">{rec.action}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="text-sm">
                          <p className="text-green-600">On-time: {rec.on_time_payments}</p>
                          <p className="text-destructive">Late: {rec.late_payments}</p>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {recommendations.length > 50 && (
                <p className="text-center text-sm text-muted-foreground mt-4">
                  Showing 50 of {recommendations.length} recommendations
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommendation Logic */}
      <Card data-testid="recommendation-logic-card">
        <CardHeader>
          <CardTitle>Recommendation Logic</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-2 mb-2">
                <ArrowUp className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-green-900 dark:text-green-100">Increase Limit</h3>
              </div>
              <ul className="text-sm text-green-800 dark:text-green-200 space-y-1">
                <li>• Low risk score (&lt;40)</li>
                <li>• Good payment history</li>
                <li>• Consistent repayment</li>
                <li>• Reward: +50% credit limit</li>
              </ul>
            </div>
            <div className="p-4 bg-amber-50 dark:bg-amber-950 rounded-lg border border-amber-200 dark:border-amber-800">
              <div className="flex items-center gap-2 mb-2">
                <Minus className="h-5 w-5 text-amber-600" />
                <h3 className="font-semibold text-amber-900 dark:text-amber-100">Maintain Limit</h3>
              </div>
              <ul className="text-sm text-amber-800 dark:text-amber-200 space-y-1">
                <li>• Medium risk score (40-70)</li>
                <li>• Moderate payment behavior</li>
                <li>• Monitor closely</li>
                <li>• Keep current limit</li>
              </ul>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
              <div className="flex items-center gap-2 mb-2">
                <ArrowDown className="h-5 w-5 text-red-600" />
                <h3 className="font-semibold text-red-900 dark:text-red-100">Decrease Limit</h3>
              </div>
              <ul className="text-sm text-red-800 dark:text-red-200 space-y-1">
                <li>• High risk score (&gt;70)</li>
                <li>• Late payments</li>
                <li>• High utilization</li>
                <li>• Reduce: -30% credit limit</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
