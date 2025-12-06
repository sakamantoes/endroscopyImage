import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Stethoscope, 
  BarChart3, 
  Database, 
  Settings,
  Activity,
  Shield,
  Brain,
  Upload,
  Users,
  FileText,
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react'
import { toast } from 'react-toastify'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import ImageUploader from './components/ImageUploader'
import ResultsDisplay from './components/ResultsDisplay'
import DatasetExplorer from './components/DatasetExplorer'
import ModelMetrics from './components/ModelMetrics'

// Main App Content Component
const AppContent = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [prediction, setPrediction] = useState(null)
  const [systemHealth, setSystemHealth] = useState({ status: 'checking', message: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    checkSystemHealth()
  }, [])

  const checkSystemHealth = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/health')
      const data = await response.json()
      setSystemHealth({ status: 'healthy', message: 'System is operational' })
      toast.success('Backend connected successfully')
    } catch (error) {
      setSystemHealth({ status: 'unhealthy', message: 'Cannot connect to backend' })
      toast.error('Failed to connect to backend. Make sure Flask server is running on port 5000.')
    }
  }

  const handlePrediction = (result) => {
    setPrediction(result)
    toast.success('Analysis completed successfully!')
  }

  const handleClear = () => {
    setPrediction(null)
  }

  // Get active tab from path
  const getActiveTab = () => {
    const path = location.pathname
    if (path === '/analyze') return 'analyze'
    if (path === '/dataset') return 'dataset'
    if (path === '/metrics') return 'metrics'
    if (path === '/system') return 'system'
    return 'dashboard'
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity, color: 'bg-blue-500', path: '/' },
    { id: 'analyze', label: 'Analyze', icon: Upload, color: 'bg-green-500', path: '/analyze' },
    { id: 'dataset', label: 'Dataset', icon: Database, color: 'bg-purple-500', path: '/dataset' },
    { id: 'metrics', label: 'Metrics', icon: BarChart3, color: 'bg-orange-500', path: '/metrics' },
    { id: 'system', label: 'System', icon: Settings, color: 'bg-gray-500', path: '/system' },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar activeTab={getActiveTab()} tabs={tabs} navigate={navigate} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* System Status Banner */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className={`mb-6 p-4 rounded-lg flex items-center justify-between ${
            systemHealth.status === 'healthy' 
              ? 'bg-green-50 border border-green-200' 
              : 'bg-red-50 border border-red-200'
          }`}
        >
          <div className="flex items-center space-x-3">
            {systemHealth.status === 'healthy' ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600" />
            )}
            <div>
              <p className="font-medium text-gray-900">
                System Status: <span className={systemHealth.status === 'healthy' ? 'text-green-700' : 'text-red-700'}>
                  {systemHealth.status === 'healthy' ? 'Operational' : 'Unavailable'}
                </span>
              </p>
              <p className="text-sm text-gray-600">{systemHealth.message}</p>
            </div>
          </div>
          <button
            onClick={checkSystemHealth}
            className="px-3 py-1 text-sm font-medium rounded-md bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            Refresh
          </button>
        </motion.div>

        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Dashboard navigate={navigate} />
              </motion.div>
            } />
            
            <Route path="/analyze" element={
              <motion.div
                key="analyze"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="space-y-6">
                  <ImageUploader 
                    onPrediction={handlePrediction} 
                    onClear={handleClear}
                    loading={loading}
                  />
                  {prediction && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 }}
                    >
                      <ResultsDisplay data={prediction} />
                    </motion.div>
                  )}
                </div>
              </motion.div>
            } />
            
            <Route path="/dataset" element={
              <motion.div
                key="dataset"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <DatasetExplorer />
              </motion.div>
            } />
            
            <Route path="/metrics" element={
              <motion.div
                key="metrics"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <ModelMetrics />
              </motion.div>
            } />
            
            <Route path="/system" element={
              <motion.div
                key="system"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">System Information</h2>
                  {systemHealth && (
                    <div className="dashboard-grid">
                      <div className="card">
                        <h2>System Information</h2>
                        <div className="system-info">
                          <p><strong>System Name:</strong> Endoscopy DL System</p>
                          <p><strong>Version:</strong> 1.0.0</p>
                          <p><strong>Status:</strong> 
                            <span className={`status-indicator status-${systemHealth.status}`}>
                              {systemHealth.status === 'healthy' ? '✓ Healthy' : '✗ Unhealthy'}
                            </span>
                          </p>
                          <p><strong>Description:</strong> Medical Image Analysis Platform</p>
                        </div>
                      </div>
                      
                      <div className="card">
                        <h2>System Health</h2>
                        <button 
                          className="btn btn-primary mt-2"
                          onClick={checkSystemHealth}
                        >
                          Check Health Status
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            } />
          </Routes>
        </AnimatePresence>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Brain className="w-6 h-6 text-blue-600" />
              <span className="text-lg font-semibold text-gray-900">Endoscopy DL System</span>
            </div>
            <div className="text-sm text-gray-600">
              <p>For research and educational purposes only • v1.0.0</p>
              <p className="mt-1">© {new Date().getFullYear()} Medical AI Research Group</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Main App Component with Router
function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App