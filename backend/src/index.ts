// src/index.ts
import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/api'; // Import your API routes

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json()); // To parse JSON request bodies
app.use(cors()); // Enable CORS for all origins (adjust for production)

// Use your API routes
app.use('/api', apiRoutes);

// Basic root route for health check
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Udyam Backend API is running!' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});