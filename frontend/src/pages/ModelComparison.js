import { useState } from 'react';
import ChartCard from '../components/ChartCard';
import { Cpu, Zap, TrendingUp, Clock, Database, Target } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const ModelComparison = () => {
  const [selectedModel, setSelectedModel] = useState('mobilenetv2');

  // Model specifications
  const modelSpecs = {
    mobilenetv2: {
      name: 'MobileNetV2',
      accuracy: 91.0,
      params: '3.5M',
      size: '14 MB',
      inferenceTime: 45,
      trainingTime: '2.5 hours',
      flops: '300M',
      description: 'Lightweight CNN designed for mobile and embedded vision applications with inverted residuals and linear bottlenecks.',
      architecture: 'Inverted Residual Blocks',
      inputSize: '224×224',
      depth: 53,
      advantages: [
        'Extremely efficient for mobile deployment',
        'Low memory footprint',
        'Fast inference speed',
        'Good balance between accuracy and speed',
        'Pre-trained on ImageNet'
      ],
      limitations: [
        'Lower accuracy compared to deeper models',
        'May struggle with complex patterns',
        'Limited capacity for fine details'
      ]
    },
    resnet34: {
      name: 'ResNet34',
      accuracy: 94.5,
      params: '21.8M',
      size: '83 MB',
      inferenceTime: 95,
      trainingTime: '5.5 hours',
      flops: '3.6B',
      description: 'Deep residual network with skip connections that enable training of very deep networks without degradation.',
      architecture: 'Residual Blocks with Skip Connections',
      inputSize: '224×224',
      depth: 34,
      advantages: [
        'Higher accuracy due to deeper architecture',
        'Better feature extraction capabilities',
        'Residual connections prevent vanishing gradients',
        'Strong performance on complex patterns',
        'Well-established and reliable'
      ],
      limitations: [
        'Higher computational requirements',
        'Larger model size',
        'Slower inference compared to MobileNet',
        'Requires more memory'
      ]
    }
  };

  // Comparison metrics data
  const comparisonData = [
    { metric: 'Accuracy', MobileNetV2: 91.0, ResNet34: 94.5 },
    { metric: 'Speed (FPS)', MobileNetV2: 22, ResNet34: 10 },
    { metric: 'Memory (MB)', MobileNetV2: 14, ResNet34: 83 }
  ];

  // Radar chart data
  const radarData = [
    { metric: 'Accuracy', MobileNetV2: 91, ResNet34: 94.5, fullMark: 100 },
    { metric: 'Speed', MobileNetV2: 88, ResNet34: 65, fullMark: 100 },
    { metric: 'Efficiency', MobileNetV2: 95, ResNet34: 60, fullMark: 100 },
    { metric: 'Memory', MobileNetV2: 92, ResNet34: 55, fullMark: 100 },
    { metric: 'Deployability', MobileNetV2: 95, ResNet34: 70, fullMark: 100 }
  ];

  // Training performance over epochs (simulated)
  const trainingData = [
    { epoch: 1, MobileNetV2: 65, ResNet34: 70 },
    { epoch: 2, MobileNetV2: 75, ResNet34: 80 },
    { epoch: 3, MobileNetV2: 82, ResNet34: 87 },
    { epoch: 4, MobileNetV2: 87, ResNet34: 91 },
    { epoch: 5, MobileNetV2: 91, ResNet34: 94.5 }
  ];

  const currentModel = modelSpecs[selectedModel];

  return (
    <div className="space-y-6" data-testid="model-comparison-page">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Model Comparison</h2>
        <p className="text-gray-400">Compare MobileNetV2 and ResNet34 architectures for face anti-spoofing</p>
      </div>

      {/* Model Selector */}
      <div className="flex gap-4">
        <button
          onClick={() => setSelectedModel('mobilenetv2')}
          className={`flex-1 p-6 rounded-lg border-2 transition-all ${
            selectedModel === 'mobilenetv2'
              ? 'border-blue-500 bg-blue-500/20'
              : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-white">MobileNetV2</h3>
            <Zap className="w-6 h-6 text-blue-400" />
          </div>
          <p className="text-sm text-gray-400">Lightweight & Fast</p>
          <div className="mt-3 flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">91%</div>
              <div className="text-xs text-gray-400">Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">45ms</div>
              <div className="text-xs text-gray-400">Inference</div>
            </div>
          </div>
        </button>

        <button
          onClick={() => setSelectedModel('resnet34')}
          className={`flex-1 p-6 rounded-lg border-2 transition-all ${
            selectedModel === 'resnet34'
              ? 'border-purple-500 bg-purple-500/20'
              : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-white">ResNet34</h3>
            <Target className="w-6 h-6 text-purple-400" />
          </div>
          <p className="text-sm text-gray-400">High Accuracy & Deep</p>
          <div className="mt-3 flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">94.5%</div>
              <div className="text-xs text-gray-400">Accuracy</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">95ms</div>
              <div className="text-xs text-gray-400">Inference</div>
            </div>
          </div>
        </button>
      </div>

      {/* Selected Model Details */}
      <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-lg p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">{currentModel.name}</h3>
            <p className="text-gray-300">{currentModel.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-gray-800/50 rounded-lg p-4">
            <Cpu className="w-5 h-5 text-blue-400 mb-2" />
            <div className="text-sm text-gray-400">Parameters</div>
            <div className="text-xl font-bold text-white">{currentModel.params}</div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <Database className="w-5 h-5 text-green-400 mb-2" />
            <div className="text-sm text-gray-400">Model Size</div>
            <div className="text-xl font-bold text-white">{currentModel.size}</div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <Clock className="w-5 h-5 text-orange-400 mb-2" />
            <div className="text-sm text-gray-400">Inference Time</div>
            <div className="text-xl font-bold text-white">{currentModel.inferenceTime}ms</div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <TrendingUp className="w-5 h-5 text-purple-400 mb-2" />
            <div className="text-sm text-gray-400">Accuracy</div>
            <div className="text-xl font-bold text-white">{currentModel.accuracy}%</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-gray-800/50 rounded-lg p-4">
            <div className="text-sm text-gray-400 mb-1">Architecture</div>
            <div className="text-white font-medium">{currentModel.architecture}</div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <div className="text-sm text-gray-400 mb-1">Training Time</div>
            <div className="text-white font-medium">{currentModel.trainingTime}</div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <div className="text-sm text-gray-400 mb-1">FLOPs</div>
            <div className="text-white font-medium">{currentModel.flops}</div>
          </div>
        </div>
      </div>

      {/* Advantages & Limitations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-green-400 mb-4">Advantages</h4>
          <ul className="space-y-2">
            {currentModel.advantages.map((advantage, index) => (
              <li key={index} className="flex items-start space-x-2">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2"></div>
                <span className="text-gray-300 text-sm">{advantage}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-orange-400 mb-4">Limitations</h4>
          <ul className="space-y-2">
            {currentModel.limitations.map((limitation, index) => (
              <li key={index} className="flex items-start space-x-2">
                <div className="w-1.5 h-1.5 bg-orange-400 rounded-full mt-2"></div>
                <span className="text-gray-300 text-sm">{limitation}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Comparison Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Side-by-side Comparison */}
        <ChartCard title="Performance Comparison" description="Key metrics comparison">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="metric" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Bar dataKey="MobileNetV2" fill="#3b82f6" />
              <Bar dataKey="ResNet34" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Radar Chart */}
        <ChartCard title="Multi-dimensional Analysis" description="Overall capabilities comparison">
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis dataKey="metric" stroke="#9ca3af" />
              <PolarRadiusAxis stroke="#9ca3af" />
              <Radar name="MobileNetV2" dataKey="MobileNetV2" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              <Radar name="ResNet34" dataKey="ResNet34" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Training Progression */}
      <ChartCard title="Training Progression" description="Accuracy improvement over epochs">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={trainingData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="epoch" stroke="#9ca3af" label={{ value: 'Epoch', position: 'insideBottom', offset: -5, fill: '#9ca3af' }} />
            <YAxis stroke="#9ca3af" label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
              labelStyle={{ color: '#fff' }}
            />
            <Legend />
            <Bar dataKey="MobileNetV2" fill="#3b82f6" />
            <Bar dataKey="ResNet34" fill="#8b5cf6" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Recommendation */}
      <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/50 rounded-lg p-6">
        <h3 className="text-xl font-bold text-white mb-4">Model Selection Recommendation</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4">
            <h4 className="font-semibold text-blue-400 mb-2">Choose MobileNetV2 if:</h4>
            <ul className="space-y-1 text-sm text-gray-300">
              <li>• Deploying on mobile or edge devices</li>
              <li>• Real-time performance is critical</li>
              <li>• Limited computational resources</li>
              <li>• Battery life is a concern</li>
              <li>• Good accuracy is acceptable</li>
            </ul>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <h4 className="font-semibold text-purple-400 mb-2">Choose ResNet34 if:</h4>
            <ul className="space-y-1 text-sm text-gray-300">
              <li>• Maximum accuracy is required</li>
              <li>• Server-side deployment</li>
              <li>• Computational resources available</li>
              <li>• Complex pattern recognition needed</li>
              <li>• Slight latency is acceptable</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Technical Specifications Table */}
      <ChartCard title="Detailed Technical Specifications" description="Complete model comparison">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-4 text-gray-300 font-semibold">Specification</th>
                <th className="text-center py-3 px-4 text-blue-400 font-semibold">MobileNetV2</th>
                <th className="text-center py-3 px-4 text-purple-400 font-semibold">ResNet34</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-gray-300">Accuracy</td>
                <td className="text-center py-3 px-4 text-white">91.0%</td>
                <td className="text-center py-3 px-4 text-white">94.5%</td>
              </tr>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-gray-300">Parameters</td>
                <td className="text-center py-3 px-4 text-white">3.5M</td>
                <td className="text-center py-3 px-4 text-white">21.8M</td>
              </tr>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-gray-300">Model Size</td>
                <td className="text-center py-3 px-4 text-white">14 MB</td>
                <td className="text-center py-3 px-4 text-white">83 MB</td>
              </tr>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-gray-300">Inference Time</td>
                <td className="text-center py-3 px-4 text-white">45ms</td>
                <td className="text-center py-3 px-4 text-white">95ms</td>
              </tr>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-gray-300">FLOPs</td>
                <td className="text-center py-3 px-4 text-white">300M</td>
                <td className="text-center py-3 px-4 text-white">3.6B</td>
              </tr>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-gray-300">Network Depth</td>
                <td className="text-center py-3 px-4 text-white">53 layers</td>
                <td className="text-center py-3 px-4 text-white">34 layers</td>
              </tr>
              <tr className="border-b border-gray-700">
                <td className="py-3 px-4 text-gray-300">Training Time (5 epochs)</td>
                <td className="text-center py-3 px-4 text-white">2.5 hours</td>
                <td className="text-center py-3 px-4 text-white">5.5 hours</td>
              </tr>
              <tr>
                <td className="py-3 px-4 text-gray-300">Best Use Case</td>
                <td className="text-center py-3 px-4 text-white">Mobile/Edge</td>
                <td className="text-center py-3 px-4 text-white">Server/Cloud</td>
              </tr>
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
};

export default ModelComparison;