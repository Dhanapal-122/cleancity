const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/cleancity';
    try {
        console.log(`Attempting to connect to MongoDB at: ${mongoUri}...`);
        const conn = await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 3000 // fail fast in 3 seconds to try fallback
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.log(`\n⚠️ Connection to MongoDB failed: ${error.message}`);
        console.log('🔄 Launching in-memory MongoDB server as fallback...');
        try {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            const memoryUri = mongoServer.getUri();
            console.log(`🌐 In-Memory MongoDB Server started at: ${memoryUri}`);
            
            const conn = await mongoose.connect(memoryUri);
            console.log(`✅ Connected to in-memory MongoDB: ${conn.connection.host}`);
        } catch (fallbackError) {
            console.error(`❌ Failed to start or connect to in-memory MongoDB: ${fallbackError.message}`);
            process.exit(1);
        }
    }
};

module.exports = connectDB;
