import { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText, TrendingUp, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Reports() {
  const [loading, setLoading] = useState(false);
  const [kpis, setKpis] = useState(null);
  const [modelPerformance, setModelPerformance] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [kpiRes, modelRes] = await Promise.all([
        axios.get(`${API}/analytics/overview`),
        axios.get(`${API}/ml/model-performance`)
      ]);
      setKpis(kpiRes.data);
      setModelPerformance(modelRes.data.performance_metrics);
    } catch (error) {
      console.error('Error fetching report data:', error);
      toast.error('Failed to load report data');
    }
  };

  const handleExportCSV = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/export/csv`);
      
      const blob = new Blob([response.data.csv_data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `credit_risk_analysis_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('CSV exported successfully!');
      setLoading(false);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast.error('Failed to export CSV');
      setLoading(false);
    }
  };

  const handleExportPDF = async () => {
    try {
      setLoading(true);
      const doc = new jsPDF();
      
      // Title
      doc.setFontSize(20);
      doc.text('Credit Risk Analysis Report', 14, 20);
      
      // Date
      doc.setFontSize(10);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);
      
      // KPIs Section
      doc.setFontSize(14);
      doc.text('Key Performance Indicators', 14, 40);
      
      const kpiData = [
        ['Metric', 'Value'],
        ['Total Users', kpis?.total_users?.toLocaleString() || '0'],
        ['Total Transactions', kpis?.total_transactions?.toLocaleString() || '0'],
        ['Default Rate', `${kpis?.default_rate || 0}%`],
        ['Avg Credit Utilization', `${kpis?.avg_credit_utilization || 0}%`],
        ['Fraud Cases', kpis?.fraud_cases?.toLocaleString() || '0'],
        ['Total Credit Extended', `₹${(kpis?.total_credit_extended / 1000000 || 0).toFixed(2)}M`]
      ];
      
      doc.autoTable({
        startY: 45,
        head: [kpiData[0]],
        body: kpiData.slice(1),
        theme: 'grid',
        headStyles: { fillColor: [15, 23, 42] }
      });
      
      // Model Performance Section
      if (modelPerformance) {
        doc.setFontSize(14);
        doc.text('ML Model Performance', 14, doc.lastAutoTable.finalY + 15);
        
        const modelData = [
          ['Metric', 'Value'],
          ['Total Predictions', modelPerformance.total_predictions?.toLocaleString() || '0'],
          ['High Risk Users', modelPerformance.high_risk_users?.toLocaleString() || '0'],
          ['Medium Risk Users', modelPerformance.medium_risk_users?.toLocaleString() || '0'],
          ['Low Risk Users', modelPerformance.low_risk_users?.toLocaleString() || '0'],
          ['Model Accuracy', `${(modelPerformance.model_accuracy * 100).toFixed(1)}%`],
          ['Precision', `${(modelPerformance.precision * 100).toFixed(1)}%`],
          ['Recall', `${(modelPerformance.recall * 100).toFixed(1)}%`],
          ['F1 Score', `${(modelPerformance.f1_score * 100).toFixed(1)}%`],
          ['Fraud Detection Rate', `${(modelPerformance.fraud_detection_rate * 100).toFixed(1)}%`]
        ];
        
        doc.autoTable({
          startY: doc.lastAutoTable.finalY + 20,
          head: [modelData[0]],
          body: modelData.slice(1),
          theme: 'grid',
          headStyles: { fillColor: [15, 23, 42] }
        });
      }
      
      // Business Insights
      doc.setFontSize(14);
      doc.text('Business Insights', 14, doc.lastAutoTable.finalY + 15);
      
      doc.setFontSize(10);
      const insights = [
        `• Potential revenue loss from defaults: ₹${((kpis?.total_credit_extended || 0) * (kpis?.default_rate || 0) / 100 / 1000000).toFixed(2)}M`,
        `• Healthy users maintaining good credit: ${((kpis?.total_users || 0) - Math.floor((kpis?.total_users || 0) * (kpis?.default_rate || 0) / 100)).toLocaleString()}`,
        `• Fraud cases requiring investigation: ${kpis?.fraud_cases || 0}`,
        `• Average credit utilization across portfolio: ${kpis?.avg_credit_utilization || 0}%`
      ];
      
      let yPos = doc.lastAutoTable.finalY + 20;
      insights.forEach(insight => {
        doc.text(insight, 14, yPos);
        yPos += 7;
      });
      
      // Save PDF
      doc.save(`credit_risk_report_${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast.success('PDF report generated successfully!');
      setLoading(false);
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF report');
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6" data-testid="reports-page">
      {/* Header */}
      <div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Reports & Export</h1>
        <p className="text-muted-foreground mt-2">Generate comprehensive analysis reports</p>
      </div>

      {/* Export Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card data-testid="export-csv-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Export to CSV
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Download complete user data with risk scores, credit limits, and recommendations in CSV format for further analysis.
            </p>
            <Button
              data-testid="btn-export-csv"
              onClick={handleExportCSV}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download CSV
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="export-pdf-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Generate PDF Report
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Generate a comprehensive PDF report with KPIs, model performance metrics, and business insights.
            </p>
            <Button
              data-testid="btn-export-pdf"
              onClick={handleExportPDF}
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
                  <Download className="mr-2 h-4 w-4" />
                  Generate PDF Report
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Model Performance */}
      {modelPerformance && (
        <Card data-testid="model-performance-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              ML Model Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Accuracy</p>
                <p className="text-2xl font-bold">{(modelPerformance.model_accuracy * 100).toFixed(1)}%</p>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Precision</p>
                <p className="text-2xl font-bold">{(modelPerformance.precision * 100).toFixed(1)}%</p>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Recall</p>
                <p className="text-2xl font-bold">{(modelPerformance.recall * 100).toFixed(1)}%</p>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">F1 Score</p>
                <p className="text-2xl font-bold">{(modelPerformance.f1_score * 100).toFixed(1)}%</p>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Fraud Detection</p>
                <p className="text-2xl font-bold">{(modelPerformance.fraud_detection_rate * 100).toFixed(1)}%</p>
              </div>
            </div>
            
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">High Risk Users</p>
                <p className="text-2xl font-bold text-destructive">{modelPerformance.high_risk_users?.toLocaleString()}</p>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Medium Risk Users</p>
                <p className="text-2xl font-bold text-amber-600">{modelPerformance.medium_risk_users?.toLocaleString()}</p>
              </div>
              <div className="p-4 border border-border rounded-lg">
                <p className="text-sm text-muted-foreground">Low Risk Users</p>
                <p className="text-2xl font-bold text-green-600">{modelPerformance.low_risk_users?.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Report Info */}
      <Card data-testid="report-info-card">
        <CardHeader>
          <CardTitle>Report Contents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">CSV Export Includes:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Complete user profiles and demographics</li>
                <li>• Risk scores and classifications</li>
                <li>• Credit limits and utilization rates</li>
                <li>• Payment history and behavior</li>
                <li>• Fraud scores and alerts</li>
                <li>• Credit limit recommendations</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">PDF Report Includes:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Executive summary with key KPIs</li>
                <li>• ML model performance metrics</li>
                <li>• Risk distribution analysis</li>
                <li>• Business impact assessment</li>
                <li>• Actionable insights and recommendations</li>
                <li>• Visual charts and graphs</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
