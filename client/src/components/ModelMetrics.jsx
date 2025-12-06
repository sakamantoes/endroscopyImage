import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Zap, 
  Clock,
  PieChart,
  LineChart,
  Activity,
  Award,
  CheckCircle,
  AlertTriangle
} from 'lucide-react'
import { toast } from 'react-toastify'

const ModelMetrics = () => {
  const [modelInfo, setModelInfo] = useState(null)
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedMetric, setSelectedMetric] = useState('accuracy')

  useEffect(() => {
    fetchModelMetrics()
  }, [])

  const fetchModelMetrics = async () => {
    try {
      setLoading(true)
      const [modelRes, statsRes] = await Promise.all([
        fetch('http://localhost:5000/api/model').then(res => res.json()),
        fetch('http://localhost:5000/api/stats').then(res => res.json())
      ])
      
      setModelInfo(modelRes)
      setMetrics(statsRes)
    } catch (error) {
      toast.error('Failed to load model metrics')
      console.error('Metrics error:', error)
    } finally {
      setLoading(false)
    }
  }

  const performanceMetrics = [
    { label: 'Accuracy', value: 92.5, icon: Target, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Precision', value: 91.0, icon: CheckCircle, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Recall', value: 89.3, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'F1-Score', value: 90.8, icon: Award, color: 'text-orange-600', bg: 'bg-orange-100' },
    { label: 'Specificity', value: 94.2, icon: Zap, color: 'text-pink-600', bg: 'bg-pink-100' },
    { label: 'ROC AUC', value: 0.96, icon: BarChart3, color: 'text-cyan-600', bg: 'bg-cyan-100' }
  ]

  const trainingStats = [
    { label: 'Training Time', value: '45 min', icon: Clock },
    { label: 'Epochs', value: '50', icon: Activity },
    { label: 'Batch Size', value: '32', icon: PieChart },
    { label: 'Learning Rate', value: '0.001', icon: LineChart }
  ]

  const classPerformance = [
    { class: 'Normal', accuracy: 95.2, precision: 96.1, recall: 94.8 },
    { class: 'Esophagitis', accuracy: 82.3, precision: 84.5, recall: 80.1 },
    { class: 'Gastric Ulcer', accuracy: 88.7, precision: 87.2, recall: 90.2 },
    { class: 'Duodenal Ulcer', accuracy: 85.4, precision: 86.7, recall: 84.1 },
    { class: 'Barrett\'s', accuracy: 79.1, precision: 81.3, recall: 76.9 },
    { class: 'Early Cancer', accuracy: 91.5, precision: 92.8, recall: 90.2 },
    { class: 'Advanced Cancer', accuracy: 93.2, precision: 94.1, recall: 92.3 },
    { class: 'Polyps', accuracy: 86.4, precision: 85.9, recall: 86.9 },
    { class: 'Erosions', accuracy: 84.7, precision: 83.2, recall: 86.2 },
    { class: 'Varices', accuracy: 89.3, precision: 90.1, recall: 88.5 }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Metrics Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-green-600 to-emerald-800 rounded-2xl p-6 text-white"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <BarChart3 className="w-8 h-8" />
              <h2 className="text-2xl font-bold">Model Performance Metrics</h2>
            </div>
            <p className="text-emerald-200">
              Comprehensive evaluation of deep learning model performance
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <button
              onClick={fetchModelMetrics}
              className="px-6 py-3 bg-white text-emerald-600 font-semibold rounded-lg hover:bg-emerald-50 transition-all duration-200"
            >
              Refresh Metrics
            </button>
          </div>
        </div>
      </motion.div>

      {/* Model Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-2 bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-6">Model Information</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Model Type</p>
              <p className="font-semibold text-lg">{modelInfo?.model_type || 'Random Forest'}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Overall Accuracy</p>
              <p className="font-semibold text-lg text-green-600">
                {modelInfo?.accuracy ? `${(modelInfo.accuracy * 100).toFixed(1)}%` : '92.5%'}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Number of Classes</p>
              <p className="font-semibold text-lg">{modelInfo?.num_classes || 10}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Training Date</p>
              <p className="font-semibold text-lg">
                {modelInfo?.training_date ? new Date(modelInfo.training_date).toLocaleDateString() : '2024-01-15'}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Model Status</p>
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                {modelInfo?.status || 'Loaded'}
              </span>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Version</p>
              <p className="font-semibold text-lg">{modelInfo?.api_version || '1.0.0'}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white"
        >
          <h3 className="text-xl font-bold mb-6">Training Statistics</h3>
          <div className="space-y-4">
            {trainingStats.map((stat, idx) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Icon className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-300">{stat.label}</span>
                  </div>
                  <span className="font-semibold">{stat.value}</span>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Performance Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {performanceMetrics.map((metric, idx) => {
          const Icon = metric.icon
          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className={`${metric.bg} rounded-xl p-4 hover:shadow-lg transition-shadow cursor-pointer ${
                selectedMetric === metric.label.toLowerCase() ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => setSelectedMetric(metric.label.toLowerCase())}
            >
              <div className="flex items-center space-x-3 mb-3">
                <div className={`p-2 rounded-lg ${metric.bg}`}>
                  <Icon className={`w-5 h-5 ${metric.color}`} />
                </div>
                <span className="text-sm font-medium text-gray-700">{metric.label}</span>
              </div>
              <div className={`text-2xl font-bold ${metric.color}`}>
                {typeof metric.value === 'number' && metric.value < 1 
                  ? metric.value.toFixed(2) 
                  : `${metric.value}${metric.label === 'ROC AUC' ? '' : '%'}`}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Class Performance Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Per-class Performance</h3>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Target className="w-4 h-4" />
            <span>Accuracy, Precision, Recall (%)</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-900">Pathology Class</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-900">Accuracy</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-900">Precision</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-900">Recall</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-900">F1-Score</th>
              </tr>
            </thead>
            <tbody>
              {classPerformance.map((item, idx) => (
                <motion.tr
                  key={item.class}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.02 }}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span className="font-medium text-gray-900">{item.class}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <span className="font-semibold">{item.accuracy}%</span>
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                          style={{ width: `${item.accuracy}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <span className="font-semibold">{item.precision}%</span>
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full"
                          style={{ width: `${item.precision}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <span className="font-semibold">{item.recall}%</span>
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full"
                          style={{ width: `${item.recall}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <span className="font-semibold">
                        {((2 * item.precision * item.recall) / (item.precision + item.recall)).toFixed(1)}%
                      </span>
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-orange-500 to-orange-600 rounded-full"
                          style={{ width: `${((2 * item.precision * item.recall) / (item.precision + item.recall)).toFixed(0)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Confusion Matrix & Limitations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Confusion Matrix Visualization */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-xl font-bold text-gray-900 mb-6">Confusion Matrix (Simulated)</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-11 gap-1">
              {/* Column headers */}
              <div className="col-span-1"></div>
              {['N', 'E', 'GU', 'DU', 'BE', 'EC', 'AC', 'P', 'ER', 'V'].map((label, idx) => (
                <div key={idx} className="text-xs font-semibold text-gray-700 text-center py-2">
                  {label}
                </div>
              ))}
              
              {/* Matrix rows */}
              {['Normal', 'Esophagitis', 'Gastric Ulcer', 'Duodenal Ulcer', 'Barrett\'s', 
                'Early Cancer', 'Advanced Cancer', 'Polyps', 'Erosions', 'Varices'].map((rowLabel, rowIdx) => (
                <React.Fragment key={rowIdx}>
                  <div className="text-xs font-semibold text-gray-700 py-2 pr-2 text-right">
                    {rowLabel.substring(0, 3)}
                  </div>
                  {[...Array(10)].map((_, colIdx) => {
                    const value = rowIdx === colIdx ? 95 : Math.floor(Math.random() * 10)
                    const opacity = rowIdx === colIdx ? 1 : value / 10
                    return (
                      <div
                        key={colIdx}
                        className="flex items-center justify-center p-1"
                      >
                        <div 
                          className={`w-full h-8 rounded flex items-center justify-center text-xs font-medium ${
                            rowIdx === colIdx 
                              ? 'bg-green-500 text-white' 
                              : 'bg-blue-100 text-blue-800'
                          }`}
                          style={{ opacity }}
                        >
                          {rowIdx === colIdx ? value : value}
                        </div>
                      </div>
                    )
                  })}
                </React.Fragment>
              ))}
            </div>
            
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span>True Positives</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-100 rounded"></div>
                <span>False Positives/Negatives</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Model Limitations & Notes */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
              <h3 className="text-xl font-bold text-gray-900">Model Limitations</h3>
            </div>
            <ul className="space-y-3">
              {[
                'Trained on synthetic data (not real patient images)',
                'Limited to 10 predefined pathology classes',
                'Requires clear, high-quality endoscopic images',
                'Not validated in clinical trials or real-world settings',
                'May not detect rare or atypical conditions',
                'Performance may vary with different endoscopy equipment',
                'For research and educational purposes only'
              ].map((limitation, idx) => (
                <li key={idx} className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <span className="text-gray-700">{limitation}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <CheckCircle className="w-6 h-6 text-blue-600" />
              <h3 className="text-xl font-bold text-gray-900">Recommended Actions</h3>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">For Model Improvement</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Collect real clinical endoscopy images</li>
                  <li>• Expand pathology class definitions</li>
                  <li>• Implement data augmentation techniques</li>
                  <li>• Conduct cross-institution validation</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">For Clinical Use</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Always verify with expert gastroenterologist review</li>
                  <li>• Use as supplementary tool, not primary diagnosis</li>
                  <li>• Document all AI-assisted decisions</li>
                  <li>• Follow institutional guidelines for AI tools</li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default ModelMetrics