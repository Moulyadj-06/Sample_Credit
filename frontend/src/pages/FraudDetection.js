import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function FraudDetection() {
  const [loading, setLoading] = useState(true);
  const [fraudAlerts, setFraudAlerts] = useState([]);
  const [fraudPatterns, setFraudPatterns] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/analytics/fraud-detection`);
      setFraudAlerts(response.data.fraud_alerts);
      setFraudPatterns(response.data.fraud_patterns);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching fraud data:', error);
      toast.error('Failed to load fraud detection data');
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6" data-testid="fraud-detection-page">
      {/* Header */}
      <div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Fraud Detection</h1>
        <p className="text-muted-foreground mt-2">Anomaly detection and suspicious activity monitoring</p>
      </div>

      {/* Fraud Patterns */}
      <Card data-testid="fraud-patterns-chart">
        <CardHeader>
          <CardTitle>Fraud Patterns Detected</CardTitle>
        </CardHeader>
        <CardContent>
          {loading || fraudPatterns.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              {loading ? 'Loading...' : 'No data available'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={fraudPatterns}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="pattern" angle={-15} textAnchor="end" height={80} />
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
                <Bar dataKey="count" fill="#EF4444" name="Occurrences" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Fraud Alerts */}
      <Card data-testid="fraud-alerts-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            High-Risk Fraud Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading alerts...</div>
          ) : fraudAlerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No high-risk alerts</div>
          ) : (
            <div className="space-y-3">
              {fraudAlerts.slice(0, 20).map((alert, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  data-testid={`fraud-alert-${index}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{alert.name}</p>
                      <Badge className="risk-high">{alert.risk_level.toUpperCase()}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground font-mono mt-1">{alert.user_id.slice(0, 16)}...</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Fraud Score</p>
                    <p className="text-2xl font-bold text-destructive">{alert.fraud_score.toFixed(1)}</p>
                  </div>
                </div>
              ))}
              {fraudAlerts.length > 20 && (
                <p className="text-center text-sm text-muted-foreground mt-4">
                  Showing 20 of {fraudAlerts.length} alerts
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Fraud Detection Info */}
      <Card data-testid="fraud-detection-info">
        <CardHeader>
          <CardTitle>Detection Methodology</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="font-semibold">ML-Based Detection</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Isolation Forest algorithm for anomaly detection</li>
                <li>• Pattern recognition across transaction history</li>
                <li>• Real-time scoring and alerting</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold">Rule-Based Detection</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Late-night high-value transactions</li>
                <li>• Sudden spending pattern changes</li>
                <li>• Geographic anomalies</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
