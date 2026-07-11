const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Set security HTTP headers
app.use(helmet({
    contentSecurityPolicy: false, // Disable CSP for local dev to avoid issues with images/map
}));

// Limit requests from same API 
const limiter = rateLimit({
    max: 100, // limit each IP to 100 requests per windowMs
    windowMs: 15 * 60 * 1000, // 15 minutes
    message: 'Too many requests from this IP, please try again in 15 minutes'
});
// app.use('/api', limiter); // Still commented out due to Express 5 compatibility investigation

// Middleware
app.use(cors({
    origin: function (origin, callback) {
        const allowedOrigins = ['http://localhost:3000', 'http://localhost:5173', process.env.CLIENT_URL];
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
app.use(express.json({ limit: '10kb' })); // Body parser, reading data from body into req.body (limited)

// Data sanitization against NoSQL query injection
// app.use(mongoSanitize()); // Commented out due to Express 5 compatibility issue

// Data sanitization against XSS
// app.use(xss()); // Commented out due to Express 5 compatibility issue

// Prevent parameter pollution
// app.use(hpp()); // Commented out due to Express 5 compatibility issue

// Serving static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));

// Add standalone analyze-image route for frontend pre-submission analysis
const { analyzeImageStandalone } = require('./controllers/reportController');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
app.post('/api/analyze-image', upload.single('image'), analyzeImageStandalone);

// Error handler (simple)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

const PORT = process.env.PORT || 5000;
const USE_HTTPS = process.env.USE_HTTPS === 'true';

let server;

if (USE_HTTPS) {
    try {
        const certPath = path.join(__dirname, 'certs');
        const options = {
            key: fs.readFileSync(path.join(certPath, 'key.pem')),
            cert: fs.readFileSync(path.join(certPath, 'cert.pem'))
        };
        server = https.createServer(options, app);
        console.log('✅ HTTPS Server enabled');
    } catch (err) {
        console.error('❌ Failed to start HTTPS server, falling back to HTTP:', err.message);
        server = http.createServer(app);
    }
} else {
    server = http.createServer(app);
}

server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on ${USE_HTTPS ? 'https' : 'http'}://localhost:${PORT}`);
});
