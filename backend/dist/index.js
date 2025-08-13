"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/index.ts
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const api_1 = __importDefault(require("./routes/api")); // Import your API routes
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use(express_1.default.json()); // To parse JSON request bodies
app.use((0, cors_1.default)()); // Enable CORS for all origins (adjust for production)
// Use your API routes
app.use('/api', api_1.default);
// Basic root route for health check
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Udyam Backend API is running!' });
});
// Start the server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
