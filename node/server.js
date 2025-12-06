const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const axios = require('axios');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Flask backend URL
const FLASK_API = 'http://localhost:5000';

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|bmp|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Endoscopy DL Proxy',
    timestamp: new Date().toISOString(),
    backend: FLASK_API
  });
});

// System info endpoint
app.get('/api/system/info', (req, res) => {
  res.json({
    system_name: "Upper Endoscopy Deep Learning Analysis System",
    version: "1.0.0",
    components: [
      "React Frontend (Port: 3000)",
      "Node.js Proxy (Port: 3001)",
      "Flask Backend (Port: 5000)"
    ],
    description: "Automated analysis of upper endoscopy images using machine learning",
    status: "operational",
    endpoints: {
      health: "/api/health",
      predict: "/api/predict",
      dataset: "/api/dataset",
      model: "/api/model",
      classes: "/api/classes",
      stats: "/api/stats"
    }
  });
});

// Proxy endpoint for predictions with file upload
app.post('/api/predict', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No image file provided',
        message: 'Please upload an image file'
      });
    }

    // Create FormData for Flask
    const FormData = require('form-data');
    const form = new FormData();
    form.append('image', fs.createReadStream(req.file.path));

    // Forward to Flask backend
    const response = await axios.post(`${FLASK_API}/api/predict`, form, {
      headers: {
        ...form.getHeaders(),
        'Content-Type': 'multipart/form-data'
      }
    });

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    // Return Flask response
    res.json(response.data);

  } catch (error) {
    console.error('Proxy prediction error:', error.message);
    
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    // Error response
    const statusCode = error.response?.status || 500;
    const errorMessage = error.response?.data?.error || error.message;
    
    res.status(statusCode).json({
      error: 'Prediction failed',
      message: errorMessage,
      details: error.response?.data || {},
      timestamp: new Date().toISOString()
    });
  }
});

// Proxy endpoint for predictions with base64
app.post('/api/predict/base64', async (req, res) => {
  try {
    if (!req.body.image) {
      return res.status(400).json({
        error: 'No image data provided',
        message: 'Please provide image as base64 string'
      });
    }

    // Forward to Flask backend
    const response = await axios.post(`${FLASK_API}/api/predict`, {
      image: req.body.image
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Return Flask response
    res.json(response.data);

  } catch (error) {
    console.error('Proxy base64 prediction error:', error.message);
    
    const statusCode = error.response?.status || 500;
    const errorMessage = error.response?.data?.error || error.message;
    
    res.status(statusCode).json({
      error: 'Prediction failed',
      message: errorMessage,
      timestamp: new Date().toISOString()
    });
  }
});

// Batch predictions endpoint
app.post('/api/batch-predict', async (req, res) => {
  try {
    if (!req.body.images || !Array.isArray(req.body.images) || req.body.images.length === 0) {
      return res.status(400).json({
        error: 'Invalid images array',
        message: 'Please provide an array of base64 encoded images'
      });
    }

    // Limit batch size
    const maxBatchSize = 10;
    const images = req.body.images.slice(0, maxBatchSize);

    // Forward to Flask backend
    const response = await axios.post(`${FLASK_API}/api/batch-predict`, {
      images: images
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    res.json(response.data);

  } catch (error) {
    console.error('Batch prediction error:', error.message);
    
    const statusCode = error.response?.status || 500;
    const errorMessage = error.response?.data?.error || error.message;
    
    res.status(statusCode).json({
      error: 'Batch prediction failed',
      message: errorMessage,
      timestamp: new Date().toISOString()
    });
  }
});

// Generic proxy for all other Flask endpoints
app.all('/api/:endpoint*', async (req, res) => {
  try {
    const endpoint = req.params.endpoint;
    const path = req.params[0] || '';
    const url = `${FLASK_API}/api/${endpoint}${path}`;
    
    // Forward request to Flask
    const response = await axios({
      method: req.method,
      url: url,
      data: req.body,
      headers: {
        ...req.headers,
        host: undefined, // Remove host header
        'Content-Type': req.headers['content-type'] || 'application/json'
      },
      params: req.query
    });

    // Return Flask response
    res.status(response.status).json(response.data);

  } catch (error) {
    console.error(`Proxy error for ${req.method} ${req.path}:`, error.message);
    
    const statusCode = error.response?.status || 500;
    const errorMessage = error.response?.data?.error || error.message;
    
    res.status(statusCode).json({
      error: 'Proxy request failed',
      message: errorMessage,
      endpoint: req.path,
      method: req.method,
      timestamp: new Date().toISOString()
    });
  }
});

// Static file serving for uploads
app.use('/uploads', express.static(uploadsDir));

// Test endpoint for development
app.get('/api/test', (req, res) => {
  res.json({
    message: 'Node.js proxy is working!',
    endpoints: {
      'POST /api/predict': 'Upload image for analysis',
      'POST /api/predict/base64': 'Send base64 image for analysis',
      'GET /api/dataset': 'Get dataset information',
      'GET /api/model': 'Get model information',
      'GET /api/classes': 'Get all pathology classes',
      'GET /api/stats': 'Get system statistics'
    },
    sample_request: {
      predict: {
        curl: 'curl -X POST -F "image=@path/to/image.jpg" http://localhost:3001/api/predict'
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: 'File too large',
        message: 'Maximum file size is 10MB'
      });
    }
    return res.status(400).json({
      error: 'File upload error',
      message: err.message
    });
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
    available_endpoints: [
      'GET /api/health',
      'GET /api/system/info',
      'POST /api/predict',
      'POST /api/predict/base64',
      'GET /api/dataset',
      'GET /api/model',
      'GET /api/classes',
      'GET /api/stats'
    ]
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
================================================
Upper Endoscopy DL Proxy Server
================================================
Server running on: http://localhost:${PORT}
Flask Backend: ${FLASK_API}
Upload directory: ${uploadsDir}

Available Endpoints:
  GET  /api/health          - Health check
  GET  /api/system/info     - System information
  POST /api/predict         - Upload image for analysis
  POST /api/predict/base64  - Send base64 image
  GET  /api/dataset         - Dataset information
  GET  /api/model           - Model information
  GET  /api/classes         - All pathology classes
  GET  /api/stats           - System statistics
  GET  /api/test            - Test endpoint

================================================
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});