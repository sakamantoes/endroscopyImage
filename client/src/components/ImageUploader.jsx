import React, { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Image as ImageIcon, FileUp, AlertCircle, Loader2, ImagePlus } from 'lucide-react'
import { toast } from 'react-toastify'

const ImageUploader = ({ onPrediction, onClear, loading }) => {
  const [uploadedFile, setUploadedFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [debugInfo, setDebugInfo] = useState('')

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image size should be less than 10MB')
      return
    }

    setUploadedFile(file)
    
    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(file)
    
    setDebugInfo(`File selected: ${file.name}, Size: ${(file.size / 1024).toFixed(1)}KB`);
  }, [])

  const { getRootProps, getInputProps } = useDropzone({
    onDrop, // This is the main onDrop handler
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.bmp', '.gif']
    },
    maxFiles: 1,
    onDragEnter: () => {
      console.log('Drag enter');
      setDragOver(true);
    },
    onDragLeave: () => {
      console.log('Drag leave');
      setDragOver(false);
    }
  })

  const handleAnalyze = async () => {
    if (!uploadedFile) {
      toast.error('Please select an image first')
      return
    }

    setIsAnalyzing(true)
    setDebugInfo('Analyzing image...');
    
    try {
      const formData = new FormData()
      formData.append('image', uploadedFile)

      console.log('Sending request to backend...');
      setDebugInfo('Sending request to backend...');

      const response = await fetch('http://localhost:5000/api/predict', {
        method: 'POST',
        body: formData
      })

      console.log('Response status:', response.status);
      setDebugInfo(`Backend response: ${response.status}`);

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      console.log('Response data:', result);
      
      if (result.status === 'error') {
        throw new Error(result.message || 'Analysis failed')
      }

      // Add image preview to result
      result.imagePreview = preview
      onPrediction(result)
      setDebugInfo('Analysis completed successfully!');
      
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error(error.message || 'Failed to analyze image')
      setDebugInfo(`Error: ${error.message}`);
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleClear = () => {
    setUploadedFile(null)
    setPreview(null)
    onClear()
    setDebugInfo('');
  }

  const handleSampleImage = async () => {
    setIsAnalyzing(true)
    setDebugInfo('Generating sample image...');
    
    try {
      // Create a sample image blob (simple white image with text)
      const canvas = document.createElement('canvas')
      canvas.width = 800
      canvas.height = 600
      const ctx = canvas.getContext('2d')
      
      // Draw background - medical blue color
      ctx.fillStyle = '#1e40af'
      ctx.fillRect(0, 0, 800, 600)
      
      // Draw some "tissue" texture
      for (let i = 0; i < 50; i++) {
        const x = Math.random() * 800
        const y = Math.random() * 600
        const radius = Math.random() * 20 + 5
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`
        ctx.fill()
      }
      
      // Draw text
      ctx.fillStyle = 'white'
      ctx.font = 'bold 32px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('SAMPLE ENDOSCOPY IMAGE', 400, 150)
      
      ctx.font = '20px Arial'
      ctx.fillText('For Testing & Demonstration Only', 400, 200)
      
      // Draw a circle to simulate lesion
      ctx.beginPath()
      ctx.arc(400, 350, 100, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)'
      ctx.lineWidth = 6
      ctx.stroke()
      
      // Fill the circle with semi-transparent red
      ctx.fillStyle = 'rgba(239, 68, 68, 0.3)'
      ctx.fill()
      
      // Draw text in circle
      ctx.fillStyle = 'white'
      ctx.font = 'bold 24px Arial'
      ctx.fillText('SIMULATED', 400, 340)
      ctx.font = 'bold 28px Arial'
      ctx.fillText('LESION', 400, 380)
      
      // Add some smaller spots
      for (let i = 0; i < 5; i++) {
        const x = 200 + Math.random() * 400
        const y = 200 + Math.random() * 300
        const radius = Math.random() * 15 + 5
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(251, 191, 36, ${Math.random() * 0.4 + 0.2})`
        ctx.fill()
      }
      
      // Convert to blob
      canvas.toBlob(async (blob) => {
        try {
          // Create FormData with the generated image
          const formData = new FormData()
          formData.append('image', blob, 'sample_endoscopy.jpg')
          
          console.log('Sending sample image to backend...');
          setDebugInfo('Sending sample image to backend...');
          
          const response = await fetch('http://localhost:5000/api/predict', {
            method: 'POST',
            body: formData
          })
          
          console.log('Sample response status:', response.status);
          
          if (!response.ok) {
            throw new Error(`Sample analysis failed: ${response.status}`)
          }
          
          const result = await response.json()
          console.log('Sample result:', result);
          
          // Add canvas image as preview
          result.imagePreview = canvas.toDataURL('image/jpeg')
          result.isSample = true
          
          // Also show preview in uploader
          setPreview(canvas.toDataURL('image/jpeg'))
          
          onPrediction(result)
          setDebugInfo('Sample image analyzed successfully!');
          toast.success('Sample image analyzed successfully!')
          
        } catch (error) {
          console.error('Sample API error:', error)
          setDebugInfo(`API Error: ${error.message}`);
          
          // If API fails, create a mock response
          const pathologies = [
            'normal',
            'esophagitis',
            'gastric_ulcer', 
            'duodenal_ulcer',
            'barretts_esophagus',
            'early_gastric_cancer',
            'advanced_gastric_cancer',
            'polyps',
            'erosions',
            'varices'
          ];
          
          const randomPathology = pathologies[Math.floor(Math.random() * pathologies.length)];
          const confidence = 0.7 + Math.random() * 0.25;
          
          const mockResult = {
            primary_prediction: {
              class: randomPathology,
              confidence: confidence,
              probability: `${(confidence * 100).toFixed(1)}%`
            },
            top_predictions: [
              { class: randomPathology, probability: confidence, confidence: `${(confidence * 100).toFixed(1)}%` },
              { class: pathologies[(pathologies.indexOf(randomPathology) + 1) % pathologies.length], 
                probability: (1 - confidence) * 0.6, 
                confidence: `${((1 - confidence) * 60).toFixed(1)}%` },
              { class: 'normal', 
                probability: (1 - confidence) * 0.4, 
                confidence: `${((1 - confidence) * 40).toFixed(1)}%` }
            ],
            bounding_box: randomPathology !== 'normal' ? {
              x: 320,
              y: 270,
              width: 160,
              height: 160,
              confidence: confidence,
              pathology: randomPathology,
              color: '#F44336'
            } : null,
            clinical_insights: {
              description: `Sample analysis showing ${randomPathology.replace('_', ' ')} detection. This is a simulated result for demonstration purposes.`,
              recommendations: [
                'This is a sample result for demonstration',
                'Upload real endoscopy images for actual analysis',
                'Always consult with a gastroenterologist for medical diagnosis'
              ],
              urgency: randomPathology === 'normal' ? 'Low' : 
                      randomPathology.includes('cancer') ? 'Critical' : 'Medium',
              differential_diagnosis: ['Sample pathology', 'Test case', 'Demo condition']
            },
            request_id: 'sample_' + Date.now(),
            status: 'success',
            model_info: {
              type: 'CNN',
              version: '1.0.0'
            },
            imagePreview: canvas.toDataURL('image/jpeg'),
            isSample: true,
            timestamp: new Date().toISOString()
          }
          
          setPreview(canvas.toDataURL('image/jpeg'))
          onPrediction(mockResult)
          setDebugInfo('Using simulated sample (backend not responding)');
          toast.info('Using simulated sample result (backend not responding)')
          
        } finally {
          setIsAnalyzing(false)
        }
      }, 'image/jpeg', 0.9)
      
    } catch (error) {
      toast.error('Failed to generate sample image')
      console.error('Sample generation error:', error)
      setDebugInfo(`Generation error: ${error.message}`);
      setIsAnalyzing(false)
    }
  }

  const supportedConditions = [
    'Normal tissue',
    'Esophagitis',
    'Gastric & Duodenal ulcers',
    'Barrett\'s esophagus',
    'Gastric cancer',
    'Polyps & Erosions',
    'Varices'
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xl p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Image Analysis</h2>
            <p className="text-gray-600 mt-1">Upload an upper endoscopy image for automated pathology detection</p>
          </div>
          <FileUp className="w-8 h-8 text-blue-600" />
        </div>

        {/* Debug Info - Hidden by default, can be enabled for troubleshooting */}
        {debugInfo && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 font-mono">{debugInfo}</p>
          </div>
        )}

        {/* Upload Area */}
        {!preview ? (
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className={`relative border-3 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
              dragOver 
                ? 'border-blue-500 bg-blue-50 scale-105' 
                : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
            }`}
            {...getRootProps()}
          >
            <input {...getInputProps()} />
            <motion.div
              animate={{ y: dragOver ? -5 : 0 }}
              className="flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mb-6">
                <Upload className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Drag & Drop or Click to Upload
              </h3>
              <p className="text-gray-600 mb-4">
                Upload JPEG, PNG, BMP, or GIF images
              </p>
              <p className="text-sm text-gray-500">
                Maximum file size: 10MB
              </p>
              {dragOver && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 bg-blue-500 bg-opacity-10 rounded-2xl"
                />
              )}
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            {/* Image Preview */}
            <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Selected Image</h3>
                <button
                  onClick={handleClear}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="flex justify-center">
                <div className="relative max-w-2xl">
                  <img
                    src={preview}
                    alt="Uploaded endoscopy"
                    className="rounded-lg shadow-lg max-h-96 object-contain"
                  />
                  {preview.includes('data:image/jpeg') && preview.includes('base64') ? (
                    <div className="absolute top-2 right-2 bg-purple-600 text-white px-3 py-1 rounded-full text-sm">
                      {uploadedFile ? 'Uploaded Image' : 'Sample Image'}
                    </div>
                  ) : (
                    <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                      Preview
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="flex-1 min-w-[200px] bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-5 h-5" />
                    <span>Analyze Image</span>
                  </>
                )}
              </motion.button>

              <button
                onClick={handleClear}
                disabled={isAnalyzing}
                className="px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Change Image
              </button>
            </div>
          </motion.div>
        )}

        {/* Sample Image Option */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Don't have an endoscopy image?</h3>
              <p className="text-gray-600">Try the system with a generated sample image</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSampleImage}
              disabled={isAnalyzing}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating Sample...</span>
                </>
              ) : (
                <>
                  <ImagePlus className="w-5 h-5" />
                  <span>Generate Sample Image</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Supported Conditions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6"
      >
        <div className="flex items-center space-x-3 mb-6">
          <AlertCircle className="w-6 h-6 text-blue-600" />
          <h3 className="text-xl font-bold text-gray-900">Supported Conditions</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {supportedConditions.map((condition, index) => (
            <motion.div
              key={condition}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="font-medium text-gray-900">{condition}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl shadow-lg p-6"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6">How It Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { step: '1', title: 'Upload Image', desc: 'Select or drag & drop your endoscopy image' },
            { step: '2', title: 'AI Analysis', desc: 'Deep learning model analyzes the image' },
            { step: '3', title: 'Get Results', desc: 'View pathology detection with confidence scores' },
            { step: '4', title: 'Clinical Insights', desc: 'Review recommendations and next steps' }
          ].map((item) => (
            <div key={item.step} className="text-center p-4">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                {item.step}
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">{item.title}</h4>
              <p className="text-sm text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default ImageUploader