const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const { detectImage } = require('./utils/aiDetector');
const { uploadToCloudinary } = require('./utils/cloudinary');
const Report = require('./models/Report');
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = process.env.JWT_SECRET || 'cleancity_secret_key';

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// --- AUTH ROUTES ---

// Signup Route
app.post('/api/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const role = email === 'admin@cleancity.com' ? 'admin' : 'user';

        const newUser = new User({ name, email, password: hashedPassword, role });
        await newUser.save();

        const token = jwt.sign({ id: newUser._id, email: newUser.email, role: newUser.role }, SECRET_KEY, { expiresIn: '24h' });
        res.status(201).json({ token, user: { id: newUser._id, name, email, role: newUser.role } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Login Route
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, SECRET_KEY, { expiresIn: '24h' });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// --- AI & REPORT ROUTES ---

// Analyze Image Route
app.post('/api/analyze-image', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No image uploaded' });
        }

        const filePath = req.file.path;
        let imageUrl = `${req.protocol}://${req.get('host')}/${filePath}`;

        // Optional Cloudinary Upload
        if (process.env.CLOUDINARY_API_KEY) {
            try {
                imageUrl = await uploadToCloudinary(filePath);
            } catch (err) {
                console.warn('Cloudinary upload failed, falling back to local storage URL');
            }
        }

        // Call the AI detection utility
        const analysis = await detectImage(filePath);

        res.json({
            ...analysis,
            image_url: imageUrl
        });
    } catch (err) {
        console.error('Image analysis error:', err);
        res.status(500).json({ message: 'Failed to analyze image' });
    }
});

// Create Report Route
app.post('/api/reports', async (req, res) => {
    try {
        const newReport = new Report(req.body);
        await newReport.save();
        res.status(201).json(newReport);
    } catch (err) {
        console.error('Error creating report:', err);
        res.status(500).json({ message: 'Failed to create report' });
    }
});

// Get All Reports
app.get('/api/reports', async (req, res) => {
    try {
        const reports = await Report.find().sort({ created_at: -1 });
        res.json(reports);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching reports' });
    }
});

// Upvote Report
app.patch('/api/reports/:id/upvote', async (req, res) => {
    try {
        const report = await Report.findByIdAndUpdate(
            req.params.id,
            { $inc: { upvotes: 1 } },
            { new: true }
        );
        res.json(report);
    } catch (err) {
        res.status(500).json({ message: 'Error upvoting report' });
    }
});

// --- STATIC ASSETS ---
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve frontend build in production
if (process.env.NODE_ENV === 'production' || process.env.SERVE_FRONTEND === 'true') {
    const frontendPath = path.join(__dirname, '../frontend/dist');
    app.use(express.static(frontendPath));
    app.get('*', (req, res) => {
        if (!req.path.startsWith('/api')) {
            res.sendFile(path.join(frontendPath, 'index.html'));
        }
    });
} else {
    app.get('/', (req, res) => {
        res.send('CleanCity API is running. Start the frontend for the full application.');
    });
}

const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
