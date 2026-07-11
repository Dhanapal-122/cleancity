const Report = require('../models/Report');
const { analyzeImage } = require('./aiController');
const path = require('path');

// @desc    Create new waste report
// @route   POST /api/reports
// @access  Private
exports.createReport = async (req, res) => {
    try {
        const {
            type,
            description,
            location_name,
            latitude,
            longitude,
            image_url,
            confidence
        } = req.body;

        const report = await Report.create({
            type,
            description,
            location_name,
            latitude,
            longitude,
            image_url,
            confidence: confidence || 0,
            user: req.user._id
        });

        res.status(201).json(report);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Standalone analyze image for pre-submission
// @route   POST /api/analyze-image
// @access  Public
exports.analyzeImageStandalone = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No image uploaded' });
        }

        const stats = analyzeImage(req.file.path);

        // Return absolute path so frontend can display image correctly
        res.json({
            ...stats,
            image_url: `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Analysis failed' });
    }
};

// @desc    Get all reports
// @route   GET /api/reports
// @access  Public
exports.getReports = async (req, res) => {
    try {
        const reports = await Report.find().populate('user', 'name email').sort({ createdAt: -1 });
        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Upvote a report
// @route   PATCH /api/reports/:id/upvote
// @access  Public
exports.upvoteReport = async (req, res) => {
    try {
        const report = await Report.findByIdAndUpdate(
            req.params.id,
            { $inc: { upvotes: 1 } },
            { new: true }
        );
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: 'Error upvoting report' });
    }
};
