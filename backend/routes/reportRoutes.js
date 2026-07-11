const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { createReport, getReports, upvoteReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

// Storage configuration for Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

// Configure upload middleware
const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb('Error: Only images are allowed!');
        }
    }
});

// Routes
router.route('/').get(getReports);
router.route('/').post(protect, createReport);
router.route('/:id/upvote').patch(upvoteReport);

module.exports = router;
