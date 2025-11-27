import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import secretSantaRoutes from './routes/secretSantaRoutes.js';

const app = express();

// Middleware
// Configure CORS to allow requests from the frontend
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // In development, allow localhost, 127.0.0.1, and local network IPs
    if (process.env.NODE_ENV !== 'production') {
      // Allow localhost and 127.0.0.1
      if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
        return callback(null, true);
      }
      
      // Allow local network IPs (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
      const localNetworkRegex = /^http:\/\/(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)/;
      if (localNetworkRegex.test(origin)) {
        return callback(null, true);
      }
    }
    
    // In production, use FRONTEND_URL or default
    const allowedOrigins = process.env.FRONTEND_URL 
      ? process.env.FRONTEND_URL.split(',')
      : ['http://localhost:5173'];
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(express.json());

// Routes
app.use('/api', secretSantaRoutes);
// Health check available at both /health and /api/health
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Secret Santa API is running' });
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🎅 Secret Santa API server running on port ${PORT}`);
  console.log(`📧 Make sure to configure SMTP settings in .env file`);
});
