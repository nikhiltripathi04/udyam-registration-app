// src/routes/api.ts
import { Router } from 'express';
import {
  generateOtp,
  verifyOtp,
  validatePan,
  submitUdyamForm,
  lookupPincode, // Import the new controller function
} from '../controllers/udyamController';

const router = Router();

router.post('/generate-otp', generateOtp);
router.post('/verify-otp', verifyOtp);
router.post('/validate-pan', validatePan);
router.post('/submit-udyam-form', submitUdyamForm);
router.get('/pincode-lookup', lookupPincode); // New route for PIN code lookup

export default router;