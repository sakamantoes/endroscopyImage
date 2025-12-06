import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Database, 
  Filter, 
  Download, 
  Eye, 
  BarChart3, 
  PieChart,
  Grid3x3,
  List,
  CheckCircle,
  ChevronDown,
  Search,
  Calendar
} from 'lucide-react'
import { toast } from 'react-toastify'

const DatasetExplorer = () => {
  const [datasetInfo, setDatasetInfo] = useState(null)
  const [sampleData, setSampleData] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('grid')
  const [selectedPathology, setSelectedPathology] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedItems, setExpandedItems] = useState({})

  useEffect(() => {
    fetchDatasetData()
  }, [])

  const fetchDatasetData = async () => {
    try {
      setLoading(true)
      const [infoRes, sampleRes] = await Promise.all([
        fetch('http://localhost:5000/api/dataset').then(res => res.json()),
        fetch('http://localhost:5000/api/dataset/sample?size=20').then(res => res.json())
      ])
      
      setDatasetInfo(infoRes)
      setSampleData(sampleRes.samples || [])
    } catch (error) {
      toast.error('Failed to load dataset information')
      console.error('Dataset error:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleExpand = (id) => {
    setExpandedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }))
  }

  const filteredData = sampleData.filter(item => {
    const matchesSearch = searchTerm === '' || 
      item.pathology.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.clinical_notes.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesPathology = selectedPathology === 'all' || item.pathology === selectedPathology
    
    return matchesSearch && matchesPathology
  })

  const pathologies = [...new Set(sampleData.map(item => item.pathology))]

  const getPathologyColor = (pathology) => {
    const colorMap = {
      'normal': 'bg-green-100 text-green-800',
      'esophagitis': 'bg-yellow-100 text-yellow-800',
      'gastric_ulcer': 'bg-red-100 text-red-800',
      'duodenal_ulcer': 'bg-orange-100 text-orange-800',
      'barretts_esophagus': 'bg-purple-100 text-purple-800',
      'early_gastric_cancer': 'bg-pink-100 text-pink-800',
      'advanced_gastric_cancer': 'bg-rose-100 text-rose-800',
      'polyps': 'bg-blue-100 text-blue-800',
      'erosions': 'bg-indigo-100 text-indigo-800',
      'varices': 'bg-cyan-100 text-cyan-800'
    }
    return colorMap[pathology] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Dataset Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-600 to-purple-800 rounded-2xl p-6 text-white"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <Database className="w-8 h-8" />
              <h2 className="text-2xl font-bold">Dataset Explorer</h2>
            </div>
            <p className="text-purple-200">
              Explore and analyze the annotated endoscopy image dataset
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <button
              onClick={fetchDatasetData}
              className="px-6 py-3 bg-white text-purple-600 font-semibold rounded-lg hover:bg-purple-50 transition-all duration-200"
            >
              Refresh Data
            </button>
          </div>
        </div>
      </motion.div>

      {/* Dataset Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { 
            label: 'Total Images', 
            value: datasetInfo?.total_images || 0, 
            icon: Database,
            color: 'bg-blue-500'
          },
          { 
            label: 'Pathology Classes', 
            value: datasetInfo?.classes?.length || 0, 
            icon: PieChart,
            color: 'bg-green-500'
          },
          { 
            label: 'Normal Images', 
            value: datasetInfo?.class_distribution?.normal || 0, 
            icon: CheckCircle,
            color: 'bg-purple-500'
          },
          { 
            label: 'Abnormal Ratio', 
            value: `${((1 - (datasetInfo?.class_distribution?.normal || 0) / (datasetInfo?.total_images || 1)) * 100).toFixed(1)}%`, 
            icon: BarChart3,
            color: 'bg-orange-500'
          }
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${stat.color} bg-opacity-10`}>
                <stat.icon className="w-6 h-6 text-gray-700" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
            <p className="text-gray-600 text-sm">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search annotations, pathologies, or notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-500" />
              <select
                value={selectedPathology}
                onChange={(e) => setSelectedPathology(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Pathologies</option>
                {pathologies.map(path => (
                  <option key={path} value={path}>
                    {path.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex items-center space-x-2 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow' : ''}`}
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow' : ''}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Pathology Distribution */}
        {datasetInfo?.class_distribution && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Class Distribution</h3>
            <div className="space-y-3">
              {Object.entries(datasetInfo.class_distribution)
                .sort(([,a], [,b]) => b - a)
                .map(([pathology, count]) => {
                  const percentage = (count / datasetInfo.total_images * 100).toFixed(1)
                  return (
                    <div key={pathology} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-gray-700">
                          {pathology.replace(/_/g, ' ')}
                        </span>
                        <span className="text-gray-600">
                          {count} ({percentage}%)
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 1, delay: 0.2 }}
                          className={`h-full ${getPathologyColor(pathology).split(' ')[0]} rounded-full`}
                        />
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        )}

        {/* Sample Data */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Sample Annotations ({filteredData.length} of {sampleData.length})
            </h3>
            <button
              onClick={() => toast.info('Export functionality coming soon')}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>

          {filteredData.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <Database className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">No samples found</h4>
              <p className="text-gray-600">Try changing your search or filter criteria</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredData.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPathologyColor(item.pathology)}`}>
                        {item.pathology.replace(/_/g, ' ')}
                      </span>
                      <button
                        onClick={() => toggleExpand(item.id)}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        <ChevronDown className={`w-5 h-5 transition-transform ${expandedItems[item.id] ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Clinical Notes</p>
                        <p className="text-gray-900 line-clamp-2">{item.clinical_notes}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className="text-gray-600">Patient ID</p>
                          <p className="font-medium">{item.patient_info?.id || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Age</p>
                          <p className="font-medium">{item.patient_info?.age || 'N/A'}</p>
                        </div>
                      </div>
                    </div>

                    {expandedItems[item.id] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4 pt-4 border-t border-gray-200"
                      >
                        <div className="space-y-3 text-sm">
                          {item.bounding_box && (
                            <div>
                              <p className="text-gray-600">Bounding Box</p>
                              <p className="font-mono">
                                ({item.bounding_box.x}, {item.bounding_box.y}) - {item.bounding_box.width}×{item.bounding_box.height}
                              </p>
                            </div>
                          )}
                          {item.annotator && (
                            <div>
                              <p className="text-gray-600">Annotator</p>
                              <p className="font-medium">{item.annotator.name}</p>
                            </div>
                          )}
                          {item.quality_metrics && (
                            <div>
                              <p className="text-gray-600">Image Quality</p>
                              <div className="flex space-x-4 mt-1">
                                <span>Focus: {item.quality_metrics.focus || 'N/A'}</span>
                                <span>Brightness: {item.quality_metrics.brightness || 'N/A'}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </div>
                  
                  <div className="bg-gray-100 px-6 py-3 flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>{item.annotation_date ? new Date(item.annotation_date).toLocaleDateString() : 'N/A'}</span>
                    </div>
                    <button
                      onClick={() => toast.info('View details coming soon')}
                      className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Details</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredData.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPathologyColor(item.pathology)}`}>
                            {item.pathology.replace(/_/g, ' ')}
                          </span>
                          <span className="text-sm text-gray-600">ID: {item.id}</span>
                        </div>
                        <button
                          onClick={() => toggleExpand(item.id)}
                          className="p-1 hover:bg-gray-100 rounded"
                        >
                          <ChevronDown className={`w-5 h-5 transition-transform ${expandedItems[item.id] ? 'rotate-180' : ''}`} />
                        </button>
                      </div>
                      
                      <p className="text-gray-700 mb-4">{item.clinical_notes}</p>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Patient ID</p>
                          <p className="font-medium">{item.patient_info?.id || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Age/Gender</p>
                          <p className="font-medium">
                            {item.patient_info?.age || 'N/A'}/{item.patient_info?.gender || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Annotator</p>
                          <p className="font-medium">{item.annotator?.name || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Date</p>
                          <p className="font-medium">
                            {item.annotation_date ? new Date(item.annotation_date).toLocaleDateString() : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {expandedItems[item.id] && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-4 pt-4 border-t border-gray-200"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600 font-medium mb-2">Image Metadata</p>
                          {item.bounding_box && (
                            <div className="mb-2">
                              <span className="text-gray-600">Bounding Box: </span>
                              <span className="font-mono">
                                {item.bounding_box.x},{item.bounding_box.y} ({item.bounding_box.width}×{item.bounding_box.height})
                              </span>
                            </div>
                          )}
                          {item.quality_metrics && (
                            <div className="space-y-1">
                              <div className="flex justify-between">
                                <span>Focus:</span>
                                <span>{item.quality_metrics.focus || 'N/A'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Brightness:</span>
                                <span>{item.quality_metrics.brightness || 'N/A'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Contrast:</span>
                                <span>{item.quality_metrics.contrast || 'N/A'}</span>
                              </div>
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-gray-600 font-medium mb-2">Risk Factors</p>
                          <div className="flex flex-wrap gap-2">
                            {(item.patient_info?.risk_factors || []).map((risk, idx) => (
                              <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                {risk}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DatasetExplorer