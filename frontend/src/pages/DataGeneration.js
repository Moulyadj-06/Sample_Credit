import { useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Database, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function DataGeneration() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [numUsers, setNumUsers] = useState(100);
  const [transactionsPerUser, setTransactionsPerUser] = useState(50);
  const [result, setResult] = useState(null);

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setResult(null);
      
      const response = await axios.post(`${API}/data/generate`, {
        num_users: parseInt(numUsers),
        transactions_per_user: parseInt(transactionsPerUser)
      });
      
      setResult(response.data);
      toast.success('Data generated successfully!');
      setLoading(false);
    } catch (error) {
      console.error('Error generating data:', error);
      toast.error('Failed to generate data');
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6" data-testid="data-generation-page">
      {/* Header */}
      <div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Data Generation</h1>
        <p className="text-muted-foreground mt-2">Generate synthetic UPI credit transaction data</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration Card */}
        <Card data-testid="data-gen-config-card">
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>Set parameters for synthetic data generation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="numUsers">Number of Users</Label>
              <Input
                id="numUsers"
                data-testid="input-num-users"
                type="number"
                min="10"
                max="1000"
                value={numUsers}
                onChange={(e) => setNumUsers(e.target.value)}
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground">Generate between 10 and 1000 users</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="transactionsPerUser">Transactions per User</Label>
              <Input
                id="transactionsPerUser"
                data-testid="input-transactions-per-user"
                type="number"
                min="10"
                max="200"
                value={transactionsPerUser}
                onChange={(e) => setTransactionsPerUser(e.target.value)}
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground">Generate between 10 and 200 transactions per user</p>
            </div>

            <Button
              data-testid="btn-generate-data"
              onClick={handleGenerate}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Database className="mr-2 h-4 w-4" />
                  Generate Data
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card data-testid="data-gen-info-card">
          <CardHeader>
            <CardTitle>What Data is Generated?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">User Profiles</p>
                  <p className="text-sm text-muted-foreground">Demographics, credit limits, account history</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">UPI Transactions</p>
                  <p className="text-sm text-muted-foreground">Amounts, timestamps, merchant categories, locations</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Risk Scores</p>
                  <p className="text-sm text-muted-foreground">ML and rule-based risk assessment</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium">Fraud Signals</p>
                  <p className="text-sm text-muted-foreground">Anomaly detection and suspicious patterns</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Result Card */}
      {result && (
        <Card data-testid="data-gen-result-card" className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Generation Complete
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-white dark:bg-card rounded-lg border">
                <p className="text-sm text-muted-foreground">Users Created</p>
                <p className="text-2xl font-bold" data-testid="result-users-created">{result.users_created}</p>
              </div>
              <div className="p-4 bg-white dark:bg-card rounded-lg border">
                <p className="text-sm text-muted-foreground">Transactions Created</p>
                <p className="text-2xl font-bold" data-testid="result-transactions-created">{result.transactions_created}</p>
              </div>
              <div className="p-4 bg-white dark:bg-card rounded-lg border">
                <p className="text-sm text-muted-foreground">Risk Scores Calculated</p>
                <p className="text-2xl font-bold" data-testid="result-risk-scores">{result.risk_scores_calculated}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => navigate('/')} data-testid="btn-view-dashboard">
                View Dashboard
              </Button>
              <Button variant="outline" onClick={() => navigate('/risk-analysis')} data-testid="btn-analyze-risk">
                Analyze Risk
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
