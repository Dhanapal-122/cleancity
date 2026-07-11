const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['overflowing', 'illegal-dump', 'litter', 'recycling']
    },
    description: {
        type: String,
        required: true
    },
    latitude: {
        type: Number,
        required: true
    },
    longitude: {
        type: Number,
        required: true
    },
    location_name: String,
    status: {
        type: String,
        default: 'pending',
        enum: ['pending', 'in-progress', 'resolved']
    },
    image_url: String,
    user_id: String, // From clerk or custom auth
    upvotes: {
        type: Number,
        default: 0
    },
    ai_confidence: Number,
    ai_detected_objects: [String],
    created_at: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Report', reportSchema);
