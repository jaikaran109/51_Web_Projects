const mongoose = require('mongoose');

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('DB Connected Successfully...');
    } catch (err) {
        console.error('DB NOT Connected:', err);
        throw err;
    }
}

module.exports = connectDB;