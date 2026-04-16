import { useState, useEffect } from 'react';
import axios from 'axios';
import MetricCard from '../components/MetricCard';
import ChartCard from '../components/ChartCard';
import { Activity, Target } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [status, setStatus] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [confusionMatrix, setConfusionMatrix] = useState(null);
  const [detectionStats, setDetectionStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statusRes, metricsRes, confusionRes, statsRes] = await Promise.all([
        axios.get(`${API}/model/status`),
        axios.get(`${API}/model/metrics`),
        axios.get(`${API}/analytics/confusion-matrix`),
        axios.get(`${API}/detection/stats`)
      ]);

      setStatus(statusRes.data);
      setMetrics(metricsRes.data);
      setConfusionMatrix(confusionRes.data);
      setDetectionStats(statsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-400">Loading dashboard...</div>
      </div>
    );
  }

  const accuracyPercentage = metrics ? (metrics.accuracy * 100).toFixed(2) : '0';
  const totalSamples = metrics?.total_samples || 0;

  // Prepare chart data
  const classDistributionData = confusionMatrix ? [
    { name: 'REAL', value: confusionMatrix.true_real + confusionMatrix.false_fake, fill: '#10b981' },
    { name: 'FAKE', value: confusionMatrix.true_fake + confusionMatrix.false_real, fill: '#ef4444' }
  ] : [];

  const performanceData = metrics ? [
    { metric: 'Precision', REAL: metrics.precision_real * 100, FAKE: metrics.precision_fake * 100 },
    { metric: 'Recall', REAL: metrics.recall_real * 100, FAKE: metrics.recall_fake * 100 },
    { metric: 'F1-Score', REAL: metrics.f1_real * 100, FAKE: metrics.f1_fake * 100 }
  ] : [];

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">System Dashboard</h2>
        <p className="text-gray-400">Real-time overview of face anti-spoofing detection system</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <MetricCard
          icon={Target}
          title="Model Accuracy"
          value={`${accuracyPercentage}%`}
          subtitle="Training dataset"
          color="blue"
          data-testid="accuracy-card"
        />
        <MetricCard
          icon={Activity}
          title="Total Detections"
          value={status?.total_detections || 0}
          subtitle="Real-time sessions"
          color="green"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Class Distribution */}
        <ChartCard title="Training Dataset Distribution" description="Total samples by class">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={classDistributionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                outerRadius={100}
                dataKey="value"
              >
                {classDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Performance Metrics */}
        <ChartCard title="Model Performance Metrics" description="Precision, Recall, and F1-Score">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="metric" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" domain={[0, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Bar dataKey="REAL" fill="#10b981" />
              <Bar dataKey="FAKE" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Mini Confusion Matrix */}
      {confusionMatrix && (
        <ChartCard title="Confusion Matrix Summary" description="Model classification results">
          <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
            <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-6 text-center">
              <div className="text-4xl font-bold text-green-400">{confusionMatrix.true_real}</div>
              <div className="text-sm text-gray-300 mt-2">True REAL</div>
              <div className="text-xs text-gray-400 mt-1">Correctly identified live faces</div>
            </div>
            <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-6 text-center">
              <div className="text-4xl font-bold text-red-400">{confusionMatrix.false_fake}</div>
              <div className="text-sm text-gray-300 mt-2">False FAKE</div>
              <div className="text-xs text-gray-400 mt-1">Live faces wrongly marked as spoof</div>
            </div>
            <div className="bg-orange-500/20 border border-orange-500/30 rounded-lg p-6 text-center">
              <div className="text-4xl font-bold text-orange-400">{confusionMatrix.false_real}</div>
              <div className="text-sm text-gray-300 mt-2">False REAL</div>
              <div className="text-xs text-gray-400 mt-1">Spoof attacks wrongly marked as live</div>
            </div>
            <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-6 text-center">
              <div className="text-4xl font-bold text-blue-400">{confusionMatrix.true_fake}</div>
              <div className="text-sm text-gray-300 mt-2">True FAKE</div>
              <div className="text-xs text-gray-400 mt-1">Correctly detected spoof attacks</div>
            </div>
          </div>
        </ChartCard>
      )}

      {/* System Information */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-white mb-4">Model Information</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Architecture:</span>
              <span className="text-white font-medium">MobileNetV2</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Input Size:</span>
              <span className="text-white font-medium">224x224</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Version:</span>
              <span className="text-white font-medium">{status?.model_version}</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-white mb-4">Training Datasets</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">CASIA-FASD:</span>
              <span className="text-white font-medium">✓ Included</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Replay-Attack:</span>
              <span className="text-white font-medium">✓ Included</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Total Samples:</span>
              <span className="text-white font-medium">{totalSamples.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-white mb-4">Detection Statistics</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">REAL Detected:</span>
              <span className="text-green-400 font-medium">{detectionStats?.real_detections || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">FAKE Detected:</span>
              <span className="text-red-400 font-medium">{detectionStats?.fake_detections || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Avg Confidence:</span>
              <span className="text-white font-medium">
                {detectionStats?.average_confidence ? `${(detectionStats.average_confidence * 100).toFixed(1)}%` : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;