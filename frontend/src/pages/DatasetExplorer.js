import { useState, useEffect } from 'react';
import axios from 'axios';
import { Database, Image, Filter } from 'lucide-react';
import ChartCard from '../components/ChartCard';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DatasetExplorer = () => {
  const [datasetStats, setDatasetStats] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDatasetStats();
  }, []);

  const fetchDatasetStats = async () => {
    try {
      const response = await axios.get(`${API}/dataset/stats`);
      setDatasetStats(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dataset stats:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-400">Loading dataset information...</div>
      </div>
    );
  }

  const classDistribution = datasetStats ? [
    { name: 'REAL Samples', value: datasetStats.real_count, fill: '#10b981' },
    { name: 'FAKE Samples', value: datasetStats.fake_count, fill: '#ef4444' }
  ] : [];

  const datasetSources = datasetStats ? [
    { source: 'CASIA-FASD', samples: datasetStats.casia_count },
    { source: 'Replay-Attack', samples: datasetStats.replay_count }
  ] : [];

  const dataSplit = datasetStats ? [
    { split: 'Training', samples: datasetStats.training_samples, fill: '#3b82f6' },
    { split: 'Validation', samples: datasetStats.validation_samples, fill: '#8b5cf6' }
  ] : [];

  // Sample images (placeholder URLs)
  const sampleImages = [
    { id: 1, type: 'REAL', dataset: 'CASIA-FASD', url: 'https://via.placeholder.com/300x300/10b981/ffffff?text=REAL+Face+Sample' },
    { id: 2, type: 'FAKE', dataset: 'CASIA-FASD', url: 'https://via.placeholder.com/300x300/ef4444/ffffff?text=Print+Attack' },
    { id: 3, type: 'REAL', dataset: 'Replay-Attack', url: 'https://via.placeholder.com/300x300/10b981/ffffff?text=REAL+Face+Sample' },
    { id: 4, type: 'FAKE', dataset: 'Replay-Attack', url: 'https://via.placeholder.com/300x300/ef4444/ffffff?text=Video+Replay' },
    { id: 5, type: 'FAKE', dataset: 'CASIA-FASD', url: 'https://via.placeholder.com/300x300/ef4444/ffffff?text=Photo+Spoof' },
    { id: 6, type: 'REAL', dataset: 'CASIA-FASD', url: 'https://via.placeholder.com/300x300/10b981/ffffff?text=REAL+Face+Sample' },
    { id: 7, type: 'FAKE', dataset: 'Replay-Attack', url: 'https://via.placeholder.com/300x300/ef4444/ffffff?text=Screen+Replay' },
    { id: 8, type: 'REAL', dataset: 'Replay-Attack', url: 'https://via.placeholder.com/300x300/10b981/ffffff?text=REAL+Face+Sample' },
  ];

  const filteredImages = selectedFilter === 'all' 
    ? sampleImages 
    : sampleImages.filter(img => img.type === selectedFilter);

  return (
    <div className="space-y-6" data-testid="dataset-explorer-page">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Dataset Explorer</h2>
        <p className="text-gray-400">Browse and analyze training datasets used for model development</p>
      </div>

      {/* Dataset Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border border-blue-500/30 rounded-lg p-6">
          <Database className="w-8 h-8 text-blue-400 mb-3" />
          <div className="text-3xl font-bold text-white mb-1">{datasetStats?.total_images.toLocaleString()}</div>
          <div className="text-sm text-gray-300">Total Images</div>
        </div>
        <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 border border-green-500/30 rounded-lg p-6">
          <Image className="w-8 h-8 text-green-400 mb-3" />
          <div className="text-3xl font-bold text-white mb-1">{datasetStats?.real_count.toLocaleString()}</div>
          <div className="text-sm text-gray-300">REAL Samples</div>
        </div>
        <div className="bg-gradient-to-br from-red-500/20 to-red-600/20 border border-red-500/30 rounded-lg p-6">
          <Image className="w-8 h-8 text-red-400 mb-3" />
          <div className="text-3xl font-bold text-white mb-1">{datasetStats?.fake_count.toLocaleString()}</div>
          <div className="text-sm text-gray-300">FAKE Samples</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border border-purple-500/30 rounded-lg p-6">
          <Filter className="w-8 h-8 text-purple-400 mb-3" />
          <div className="text-3xl font-bold text-white mb-1">2</div>
          <div className="text-sm text-gray-300">Data Sources</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard title="Class Distribution" description="Balance of REAL vs FAKE samples">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={classDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name.split(' ')[0]}: ${(percent * 100).toFixed(1)}%`}
                outerRadius={80}
                dataKey="value"
              >
                {classDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Dataset Sources" description="Samples per dataset">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={datasetSources}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="source" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                labelStyle={{ color: '#fff' }}
              />
              <Bar dataKey="samples" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Train/Val Split" description="Data distribution">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={dataSplit}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ split, percent }) => `${split}: ${(percent * 100).toFixed(1)}%`}
                outerRadius={80}
                dataKey="samples"
              >
                {dataSplit.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Dataset Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">CASIA-FASD Dataset</h3>
          <p className="text-sm text-gray-400 mb-4">
            The CASIA Face Anti-Spoofing Database contains samples from print attacks and video replay attacks.
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Total Samples:</span>
              <span className="text-white font-medium">{datasetStats?.casia_count.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Attack Types:</span>
              <span className="text-white font-medium">Print, Video Replay</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Quality:</span>
              <span className="text-white font-medium">Low to High Resolution</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Replay-Attack Dataset</h3>
          <p className="text-sm text-gray-400 mb-4">
            Replay-Attack database focuses on video replay attacks with varied lighting conditions and quality.
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Total Samples:</span>
              <span className="text-white font-medium">{datasetStats?.replay_count.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Attack Types:</span>
              <span className="text-white font-medium">Mobile Replay, Tablet Replay</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Lighting:</span>
              <span className="text-white font-medium">Controlled & Adverse</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sample Images Browser */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">Sample Images</h3>
            <p className="text-sm text-gray-400">Browse examples from the training datasets</p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSelectedFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedFilter === 'all'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedFilter('REAL')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedFilter === 'REAL'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              REAL
            </button>
            <button
              onClick={() => setSelectedFilter('FAKE')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedFilter === 'FAKE'
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              FAKE
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {filteredImages.map((image) => (
            <div key={image.id} className="group relative">
              <div className="aspect-square bg-gray-700 rounded-lg overflow-hidden">
                <img
                  src={image.url}
                  alt={`${image.type} sample from ${image.dataset}`}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="mt-2">
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-semibold ${
                    image.type === 'REAL' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {image.type}
                  </span>
                  <span className="text-xs text-gray-400">{image.dataset}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            Note: Sample images are placeholders. In production, actual dataset images would be displayed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DatasetExplorer;