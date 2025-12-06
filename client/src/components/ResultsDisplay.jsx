import React from 'react'
import { motion } from 'framer-motion'
import { 
  CheckCircle, 
  AlertTriangle, 
  Activity, 
  TrendingUp, 
  FileText,
  Clock,
  Award,
  Calendar,
  Target
} from 'lucide-react'

const ResultsDisplay = ({ data }) => {
  if (!data) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <FileText className="w-10 h-10 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Analysis Results</h3>
        <p className="text-gray-600">Upload an image to see analysis results</p>
      </div>
    )
  }

  const primary = data.primary_prediction
  const alternatives = data.top_predictions || []
  const insights = data.clinical_insights || {}
  const bbox = data.bounding_box
  const timestamp = data.timestamp

  const getSeverityColor = (pathology) => {
    const severityMap = {
      'normal': 'bg-green-100 text-green-800',
      'esophagitis': 'bg-yellow-100 text-yellow-800',
      'gastric_ulcer': 'bg-orange-100 text-orange-800',
      'duodenal_ulcer': 'bg-orange-100 text-orange-800',
      'barretts_esophagus': 'bg-red-100 text-red-800',
      'early_gastric_cancer': 'bg-red-100 text-red-800',
      'advanced_gastric_cancer': 'bg-red-100 text-red-800',
      'polyps': 'bg-blue-100 text-blue-800',
      'erosions': 'bg-purple-100 text-purple-800',
      'varices': 'bg-indigo-100 text-indigo-800'
    }
    return severityMap[primary?.class] || 'bg-gray-100 text-gray-800'
  }

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.9) return 'bg-green-500'
    if (confidence >= 0.7) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Results Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Analysis Results</h2>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">
                  {timestamp ? new Date(timestamp).toLocaleString() : 'Just now'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Analysis ID: {data.request_id?.substring(0, 8) || 'N/A'}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 md:mt-0">
            <span className="px-4 py-2 bg-white bg-opacity-20 rounded-full text-sm font-medium">
              Status: Completed
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Primary Diagnosis */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Primary Diagnosis</h3>
              <Award className="w-6 h-6 text-yellow-500" />
            </div>

            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-4">
                  <div className={`px-4 py-2 rounded-lg ${getSeverityColor(primary?.class)} font-semibold`}>
                    {primary?.class?.replace(/_/g, ' ').toUpperCase()}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    <span className="text-lg font-bold">{primary?.probability || 'N/A'}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Confidence Level</span>
                      <span>{primary?.confidence ? `${(primary.confidence * 100).toFixed(1)}%` : 'N/A'}</span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(primary?.confidence || 0) * 100}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={`h-full ${getConfidenceColor(primary?.confidence)} rounded-full`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">Severity</div>
                      <div className="font-semibold text-gray-900">
                        {insights.urgency === 'Critical' ? 'High' : 
                         insights.urgency === 'High' ? 'Medium' : 
                         insights.urgency === 'Medium' ? 'Moderate' : 'Low'}
                      </div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">Urgency</div>
                      <div className="font-semibold text-gray-900">{insights.urgency || 'N/A'}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bounding Box Info */}
              {bbox && (
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <Activity className="w-5 h-5 text-orange-600" />
                    <h4 className="font-semibold text-gray-900">Lesion Detection</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Location</span>
                      <span className="font-medium">X: {bbox.x}, Y: {bbox.y}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Size</span>
                      <span className="font-medium">{bbox.width} × {bbox.height}px</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Detection Confidence</span>
                      <span className="font-medium">{bbox.confidence ? `${(bbox.confidence * 100).toFixed(1)}%` : 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Clinical Insights */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Clinical Insights</h3>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span>Description</span>
                </h4>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
                  {insights.description || 'No description available'}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span>Recommendations</span>
                </h4>
                <ul className="space-y-2">
                  {(insights.recommendations || []).map((rec, idx) => (
                    <li key={idx} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <span className="text-gray-700">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {insights.differential_diagnosis && insights.differential_diagnosis.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                    <span>Differential Diagnosis</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {insights.differential_diagnosis.map((dx, idx) => (
                      <span key={idx} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                        {dx}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Alternative Diagnoses & Model Info */}
        <div className="space-y-6">
          {/* Alternative Diagnoses */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Alternative Diagnoses</h3>
            <div className="space-y-4">
              {alternatives.slice(1).map((alt, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-4 border border-gray-200 rounded-xl hover:border-blue-300 transition-colors"
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-900">
                      {alt.class?.replace(/_/g, ' ')}
                    </span>
                    <span className="text-sm font-semibold text-blue-600">
                      {alt.confidence || alt.probability}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
                      style={{ width: `${(alt.probability || 0) * 100}%` }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Model Information */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white">
            <h3 className="text-xl font-bold mb-6">Model Information</h3>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-gray-300 mb-1">Model Type</div>
                <div className="font-semibold">{data.model_info?.type || 'CNN Ensemble'}</div>
              </div>
              <div>
                <div className="text-sm text-gray-300 mb-1">Version</div>
                <div className="font-semibold">{data.model_info?.version || '1.0.0'}</div>
              </div>
              <div>
                <div className="text-sm text-gray-300 mb-1">Training Date</div>
                <div className="font-semibold">2024-01-15</div>
              </div>
              <div>
                <div className="text-sm text-gray-300 mb-1">Accuracy</div>
                <div className="font-semibold">92.5%</div>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-gray-700">
              <p className="text-sm text-gray-400">
                This analysis is for research purposes only. Always consult with a qualified healthcare professional for medical diagnosis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default ResultsDisplay