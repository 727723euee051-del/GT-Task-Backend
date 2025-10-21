require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const plantRoutes = require('./routers/plantRoutes');

const PORT = process.env.PORT || 8080;
const MONGO_URI = process.env.MONGO_URI;

// Define allowed origins - including examly.io domains
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://8081-karthick-proj-premiumproject.examly.io";

const app = express();

/* ---------------------------------------------------
   ✅ CORS CONFIGURATION for Examly Environment
--------------------------------------------------- */
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, Postman, curl)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      ALLOWED_ORIGIN,
      "https://8081-karthick-proj-premiumproject.examly.io",
      "http://localhost:8081",
      "http://127.0.0.1:8081",
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:8080",
      "http://127.0.0.1:8080",
      "https://8080-karthick-proj-premiumproject.examly.io",
      "https://8081-karthick-proj-premiumproject.examly.io"
    ];

    if (allowedOrigins.includes(origin) || origin.includes('examly.io') || origin.includes('localhost')) {
      console.log(`✅ Allowed by CORS: ${origin}`);
      callback(null, true);
    } else {
      console.log(`❌ Blocked by CORS: ${origin}`);
      callback(new Error("CORS policy: This origin is not allowed."));
    }
  },
  methods: ["GET", "POST", "DELETE", "PUT"], // ✅ Added PUT
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

/* ---------------------------------------------------
   Middleware
--------------------------------------------------- */
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - Origin: ${req.headers.origin || 'none'}`);
  next();
});

/* ---------------------------------------------------
   Routes
--------------------------------------------------- */
app.use('/api', plantRoutes);

app.get('/', (req, res) => {
  res.json({ 
    message: '🌱 Garden Task Organizer API is running!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    allowedOrigin: ALLOWED_ORIGIN
  });
});

app.use((req, res, next) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method
  });
});

app.use((err, req, res, next) => {
  console.error('🚨 Error:', err.message);

  if (err.message.includes('CORS')) {
    return res.status(403).json({
      error: 'CORS Error',
      message: `Origin not allowed.`,
      allowedOrigins: [
        "https://8081-karthick-proj-premiumproject.examly.io",
        "http://localhost:8081",
        "http://localhost:3000"
      ]
    });
  }

  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong!' : err.message
  });
});

/* ---------------------------------------------------
   Database Connection
--------------------------------------------------- */
const connectDB = async () => {
  try {
    if (!MONGO_URI) {
      throw new Error('MongoDB URI is not defined in environment variables');
    }

    console.log('🔗 Attempting to connect to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB successfully');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 CORS enabled for: ${ALLOWED_ORIGIN}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🗄️  MongoDB: Connected to gardentaskorganizer database`);
      console.log(`🔗 API Base URL: http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('💡 Tips:');
    console.log('   - Check if MongoDB Atlas IP is whitelisted');
    console.log('   - Verify MongoDB credentials');
    console.log('   - Check internet connection');
    process.exit(1);
  }
};

mongoose.connection.on('error', err => {
  console.error('❌ MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('✅ MongoDB reconnected');
});

process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  await mongoose.connection.close();
  console.log('✅ MongoDB connection closed');
  process.exit(0);
});

// Initialize the application
connectDB();
