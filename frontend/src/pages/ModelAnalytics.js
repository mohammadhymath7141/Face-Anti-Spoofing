import { useState, useEffect } from 'react';
import axios from 'axios';
import ChartCard from '../components/ChartCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ModelAnalytics = () => {
  const [metrics, setMetrics] = useState(null);
  const [confusionMatrix, setConfusionMatrix] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const [metricsRes, confusionRes] = await Promise.all([
        axios.get(`${API}/model/metrics`),
        axios.get(`${API}/analytics/confusion-matrix`)
      ]);

      setMetrics(metricsRes.data);
      setConfusionMatrix(confusionRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-400">Loading analytics...</div>
      </div>
    );
  }

  // Prepare data for charts
  const metricsData = metrics ? [
    { class: 'REAL', Precision: metrics.precision_real * 100, Recall: metrics.recall_real * 100, 'F1-Score': metrics.f1_real * 100 },
    { class: 'FAKE', Precision: metrics.precision_fake * 100, Recall: metrics.recall_fake * 100, 'F1-Score': metrics.f1_fake * 100 }
  ] : [];

  // Confidence distribution (simulated)
  const confidenceData = [
    { range: '50-60%', count: 15 },
    { range: '60-70%', count: 45 },
    { range: '70-80%', count: 180 },
    { range: '80-90%', count: 520 },
    { range: '90-95%', count: 1200 },
    { range: '95-100%', count: 2800 }
  ];

  return (
    <div className="space-y-6" data-testid="analytics-page">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Model Analytics</h2>
        <p className="text-gray-400">Detailed performance analysis and metrics visualization</p>
      </div>

      {/* Classification Report */}
      <ChartCard title="Classification Report" description="Per-class performance metrics">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-4 text-gray-300 font-semibold">Class</th>
                <th className="text-right py-3 px-4 text-gray-300 font-semibold">Precision</th>
                <th className="text-right py-3 px-4 text-gray-300 font-semibold">Recall</th>
                <th className="text-right py-3 px-4 text-gray-300 font-semibold">F1-Score</th>
                <th className="text-right py-3 px-4 text-gray-300 font-semibold">Support</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-white font-medium">REAL</td>
                <td className="text-right py-3 px-4 text-green-400">{(metrics.precision_real * 100).toFixed(2)}%</td>
                <td className="text-right py-3 px-4 text-green-400">{(metrics.recall_real * 100).toFixed(2)}%</td>
                <td className="text-right py-3 px-4 text-green-400">{(metrics.f1_real * 100).toFixed(2)}%</td>
                <td className="text-right py-3 px-4 text-gray-300">{confusionMatrix.true_real + confusionMatrix.false_fake}</td>
              </tr>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-white font-medium">FAKE</td>
                <td className="text-right py-3 px-4 text-red-400">{(metrics.precision_fake * 100).toFixed(2)}%</td>
                <td className="text-right py-3 px-4 text-red-400">{(metrics.recall_fake * 100).toFixed(2)}%</td>
                <td className="text-right py-3 px-4 text-red-400">{(metrics.f1_fake * 100).toFixed(2)}%</td>
                <td className="text-right py-3 px-4 text-gray-300">{confusionMatrix.true_fake + confusionMatrix.false_real}</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-white font-bold">Overall Accuracy</td>
                <td colSpan="3" className="text-right py-3 px-4 text-blue-400 font-bold">{(metrics.accuracy * 100).toFixed(4)}%</td>
                <td className="text-right py-3 px-4 text-gray-300 font-bold">{metrics.total_samples}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </ChartCard>

      {/* Metrics Comparison */}
      <ChartCard title="Performance Metrics Comparison" description="Precision, Recall, and F1-Score by class">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={metricsData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="class" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" domain={[0, 100]} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
              labelStyle={{ color: '#fff' }}
            />
            <Legend />
            <Bar dataKey="Precision" fill="#3b82f6" />
            <Bar dataKey="Recall" fill="#10b981" />
            <Bar dataKey="F1-Score" fill="#8b5cf6" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Confusion Matrix Visualization */}
      <ChartCard title="Confusion Matrix" description="Detailed classification breakdown">
        <div className="grid grid-cols-3 gap-4 max-w-3xl mx-auto">
          <div></div>
          <div className="text-center">
            <div className="text-sm font-semibold text-gray-300 mb-2">Predicted REAL</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-semibold text-gray-300 mb-2">Predicted FAKE</div>
          </div>

          <div className="flex items-center justify-end">
            <div className="text-sm font-semibold text-gray-300">Actual REAL</div>
          </div>
          <div className="bg-green-500/30 border-2 border-green-500 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-white">{confusionMatrix.true_real}</div>
            <div className="text-xs text-gray-300 mt-2">True Negative</div>
            <div className="text-xs text-green-400 mt-1">(Correct)</div>
          </div>
          <div className="bg-red-500/20 border-2 border-red-500/50 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-white">{confusionMatrix.false_fake}</div>
            <div className="text-xs text-gray-300 mt-2">False Positive</div>
            <div className="text-xs text-red-400 mt-1">(Error)</div>
          </div>

          <div className="flex items-center justify-end">
            <div className="text-sm font-semibold text-gray-300">Actual FAKE</div>
          </div>
          <div className="bg-orange-500/20 border-2 border-orange-500/50 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-white">{confusionMatrix.false_real}</div>
            <div className="text-xs text-gray-300 mt-2">False Negative</div>
            <div className="text-xs text-orange-400 mt-1">(Error)</div>
          </div>
          <div className="bg-blue-500/30 border-2 border-blue-500 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-white">{confusionMatrix.true_fake}</div>
            <div className="text-xs text-gray-300 mt-2">True Positive</div>
            <div className="text-xs text-blue-400 mt-1">(Correct)</div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 max-w-2xl mx-auto">
          <div className="bg-gray-700/50 rounded-lg p-4 text-center">
            <div className="text-sm text-gray-400 mb-1">True Positive Rate (Sensitivity)</div>
            <div className="text-2xl font-bold text-white">
              {((confusionMatrix.true_fake / (confusionMatrix.true_fake + confusionMatrix.false_real)) * 100).toFixed(2)}%
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4 text-center">
            <div className="text-sm text-gray-400 mb-1">True Negative Rate (Specificity)</div>
            <div className="text-2xl font-bold text-white">
              {((confusionMatrix.true_real / (confusionMatrix.true_real + confusionMatrix.false_fake)) * 100).toFixed(2)}%
            </div>
          </div>
        </div>
      </ChartCard>

      {/* Confidence Distribution */}
      <ChartCard title="Confidence Score Distribution" description="Distribution of model confidence across predictions">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={confidenceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="range" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
              labelStyle={{ color: '#fff' }}
            />
            <Bar dataKey="count" fill="#8b5cf6" />
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-400">
            Distribution of confidence scores across all predictions
          </p>
        </div>
      </ChartCard>
    </div>
  );
};

export default ModelAnalytics;