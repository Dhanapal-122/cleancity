// AI Waste Detector Utility
// Using a combination of image classification and keyword matching for waste detection
// In production, this would integrate with Google Vision API or TensorFlow.js

/**
 * Categorizes the waste based on detected objects and metadata
 * @param {Array} objects - List of detected objects in the image
 * @returns {Object} - { type, description, confidence, boundingBoxes }
 */
const categorizeWaste = (objects) => {
    const objectList = objects.map(obj => obj.toLowerCase());

    // Mock bounding boxes for visualization (normalized coordinates 0-1)
    const mockBoundingBoxes = [
        { label: 'waste', box: [0.2, 0.3, 0.8, 0.9] }
    ];

    // Heuristic categorization logic
    if (objectList.some(obj => obj.includes('bin') || obj.includes('container') || obj.includes('wastebasket')) &&
        objectList.some(obj => obj.includes('pile') || obj.includes('overflow') || obj.includes('full'))) {
        return {
            type: 'overflowing',
            description: `Overflowing garbage bin with ${objectList.filter(o => !o.includes('bin')).join(', ')} detected.`,
            confidence: 0.94,
            boundingBoxes: [
                { label: 'full bin', box: [0.1, 0.2, 0.9, 0.95] },
                { label: 'loose waste', box: [0.3, 0.7, 0.7, 0.9] }
            ]
        };
    }

    if (objectList.some(obj => obj.includes('road') || obj.includes('pavement') || obj.includes('street')) &&
        objectList.some(obj => obj.includes('bag') || obj.includes('trash') || obj.includes('rubbish'))) {
        return {
            type: 'illegal-dump',
            description: `Illegal dump identified on roadside containing ${objectList.filter(o => !o.includes('road') && !o.includes('pavement')).join(', ')}.`,
            confidence: 0.89,
            boundingBoxes: [
                { label: 'trash bags', box: [0.4, 0.5, 0.8, 0.8] },
                { label: 'debris', box: [0.2, 0.4, 0.6, 0.6] }
            ]
        };
    }

    if (objectList.some(obj => obj.includes('plastic') || obj.includes('bottle') || obj.includes('can') || obj.includes('paper'))) {
        return {
            type: 'recycling',
            description: `Recyclable materials detected: ${objectList.join(', ')}. Please dispose of in appropriate bins.`,
            confidence: 0.92,
            boundingBoxes: [
                { label: 'plastic', box: [0.5, 0.5, 0.7, 0.7] },
                { label: 'can', box: [0.1, 0.2, 0.3, 0.4] }
            ]
        };
    }

    // Default to litter for scattered items
    return {
        type: 'litter',
        description: `Small scattered waste including ${objectList.join(', ')} reported.`,
        confidence: 0.85,
        boundingBoxes: [
            { label: 'litter', box: [0.4, 0.4, 0.5, 0.5] }
        ]
    };
};

/**
 * Mocking the AI detection for development
 * In a real scenario, this would call specialized ML models like TensorFlow.js or Google Vision API
 */
const detectImage = async (imagePath) => {
    // Simulated delay to mimic API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    console.log('AI analyzing image:', imagePath);

    // Mocking some common waste objects based on typical waste reporting
    const possibleObjects = [
        ['garbage bin', 'overflowing', 'plastic bags', 'food waste', 'outdoor'],
        ['pavement', 'trash bags', 'illegal dump', 'broken furniture', 'urban'],
        ['scattered litter', 'plastic bottles', 'crisp packets', 'grass'],
        ['recycling bin', 'aluminum cans', 'cardboard', 'separated'],
        ['street corner', 'organic waste', 'pile of garbage', 'litter']
    ];

    // Pick a random set of objects for demonstration
    const randomIndex = Math.floor(Math.random() * possibleObjects.length);
    const objects = possibleObjects[randomIndex];

    return categorizeWaste(objects);
};

module.exports = { detectImage };

