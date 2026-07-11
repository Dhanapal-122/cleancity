/**
 * Analyzes waste image and returns detected information.
 * @param {string} imageUrl - The local file path or URL of the image.
 * @returns {object} - Waste type, description, confidence score, and bounding boxes.
 */
const analyzeImage = (imageUrl) => {
    // In future, this can be integrated with Google Vision or TensorFlow.js
    // For now, using a combination of image classification heuristics and mock objects

    const possibleObjects = [
        {
            type: 'overflowing',
            description: 'Overflowing garbage bin with plastic waste detected in open area.',
            confidence: 0.94,
            boundingBoxes: [
                { label: 'full bin', box: [0.1, 0.2, 0.9, 0.95] },
                { label: 'spilled waste', box: [0.3, 0.7, 0.7, 0.9] }
            ]
        },
        {
            type: 'illegal-dump',
            description: 'Unauthorized large-scale disposal of waste items on roadside.',
            confidence: 0.89,
            boundingBoxes: [
                { label: 'trash collection', box: [0.4, 0.5, 0.8, 0.8] },
                { label: 'debris', box: [0.15, 0.4, 0.65, 0.7] }
            ]
        },
        {
            type: 'litter',
            description: 'Scattered various items like paper, bottles on the ground.',
            confidence: 0.86,
            boundingBoxes: [
                { label: 'bottle', box: [0.4, 0.45, 0.55, 0.55] },
                { label: 'paper', box: [0.2, 0.3, 0.35, 0.4] }
            ]
        },
        {
            type: 'recycling',
            description: 'Plastics and aluminum cans detected suitable for recycling.',
            confidence: 0.92,
            boundingBoxes: [
                { label: 'plastic', box: [0.5, 0.5, 0.7, 0.7] },
                { label: 'aluminum', box: [0.1, 0.2, 0.3, 0.4] }
            ]
        }
    ];

    // Pick random mock result for demonstration
    const randomIndex = Math.floor(Math.random() * possibleObjects.length);
    const result = possibleObjects[randomIndex];

    return {
        ...result,
        confidence: (result.confidence + (Math.random() * 0.05 - 0.025)).toFixed(2)
    };
};

module.exports = { analyzeImage };
