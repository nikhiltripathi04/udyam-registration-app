// src/controllers/udyamController.ts
import { Request, Response } from 'express';
import { validateInput } from '../utils/validation';
import { aadhaarService } from '../services/aadhaarService'; // This service uses Prisma
import { panService } from '../services/panService';     // This service uses Prisma
import { udyamService } from '../services/udyamService';   // This service uses Prisma
import axios from 'axios'; // Keep axios for external API calls like pincode lookup

// POST /api/generate-otp
export const generateOtp = async (req: Request, res: Response) => {
  const { aadhaarNumber, nameAsPerAadhaar, pinCode } = req.body;

  const validationSchema = {
    aadhaarNumber: /^\d{12}$/,
    nameAsPerAadhaar: /^[A-Za-z\s.'-]+$/,
    pinCode: /^\d{6}$/,
  };
  const requiredFields = ['aadhaarNumber', 'nameAsPerAadhaar', 'pinCode'];

  const errors = validateInput(req.body, validationSchema, requiredFields);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  try {
    // Delegate to service for OTP generation and Aadhaar record handling
    const otp = await aadhaarService.generateAndStoreOtp(aadhaarNumber, nameAsPerAadhaar, pinCode);
    console.log(`Generated OTP for ${aadhaarNumber}: ${otp}`); // For testing
    res.status(200).json({ success: true, message: 'OTP sent successfully!' });
  } catch (error: any) {
    console.error('Error in generateOtp controller:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

// POST /api/verify-otp
export const verifyOtp = async (req: Request, res: Response) => {
  const { aadhaarNumber, otp } = req.body;

  const validationSchema = {
    aadhaarNumber: /^\d{12}$/,
    otp: /^\d{6}$/,
  };
  const requiredFields = ['aadhaarNumber', 'otp'];

  const errors = validateInput(req.body, validationSchema, requiredFields);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  try {
    // Delegate to service for OTP verification
    const isVerified = await aadhaarService.verifyOtp(aadhaarNumber, otp);
    if (isVerified) {
      res.status(200).json({ success: true, message: 'OTP verified successfully!' });
    } else {
      res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });
    }
  } catch (error: any) {
    console.error('Error in verifyOtp controller:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

// POST /api/validate-pan
export const validatePan = async (req: Request, res: Response) => {
  const { panNumber, nameAsPerPan, dobOrDoiAsPerPan, consentPan } = req.body;

  const validationSchema = {
    panNumber: /^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$/,
    nameAsPerPan: /^[A-Za-z\s.'-]+$/,
    dobOrDoiAsPerPan: (value: string) => !isNaN(new Date(value).getTime()),
    consentPan: (value: boolean) => value === true,
  };
  const requiredFields = ['panNumber', 'nameAsPerPan', 'dobOrDoiAsPerPan', 'consentPan'];

  const errors = validateInput(req.body, validationSchema, requiredFields);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  try {
    // Convert DOB string to Date object for Prisma
    const dobDate = new Date(dobOrDoiAsPerPan);
    // Delegate to service for PAN details storage/update
    await panService.storeOrUpdatePanDetails({
      panNumber,
      nameAsPerPan,
      dobOrDoiAsPerPan: dobDate,
      consentPan,
    });
    res.status(200).json({ success: true, message: 'PAN details validated successfully!' });
  } catch (error: any) {
    console.error('Error in validatePan controller:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

// POST /api/submit-udyam-form
export const submitUdyamForm = async (req: Request, res: Response) => {
  const {
    aadhaarNumber,
    panNumber,
    udyamRegistrationNumber,
    organisationType,
    businessActivity,
    // Include other fields needed for comprehensive validation and storage
    nameAsPerAadhaar, pinCode, city, state, nameAsPerPan, dobOrDoiAsPerPan, consentPan
  } = req.body;

  // Comprehensive validation for all fields
  const validationSchema = {
    aadhaarNumber: /^\d{12}$/,
    nameAsPerAadhaar: /^[A-Za-z\s.'-]+$/,
    pinCode: /^\d{6}$/,
    city: /^[A-Za-z\s.'-]+$/,
    state: /^[A-Za-z\s.'-]+$/,
    panNumber: /^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$/,
    nameAsPerPan: /^[A-Za-z\s.'-]+$/,
    dobOrDoiAsPerPan: (value: string) => !isNaN(new Date(value).getTime()),
    consentPan: (value: boolean) => value === true,
    udyamRegistrationNumber: /^UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}$/,
    organisationType: (value: string) => value !== '0' && value !== '',
    businessActivity: (value: string) => value !== ''
  };

  const requiredFields = [
    'aadhaarNumber', 'nameAsPerAadhaar', 'pinCode', 'city', 'state',
    'panNumber', 'nameAsPerPan', 'dobOrDoiAsPerPan', 'consentPan',
    'udyamRegistrationNumber', 'organisationType', 'businessActivity'
  ];

  const errors = validateInput(req.body, validationSchema, requiredFields);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  try {
    // Perform backend verification checks (Aadhaar OTP and PAN validation status)
    const otpRecord = await aadhaarService.findLatestVerifiedOtp(aadhaarNumber);
    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'Aadhaar not verified via OTP.' });
    }

    const panRecord = await panService.findPanDetails(panNumber);
    if (!panRecord || !panRecord.isPanValidated) {
      return res.status(400).json({ success: false, message: 'PAN not validated.' });
    }

    // Submit Udyam Registration details
    await udyamService.submitUdyamRegistration({
      udyamRegistrationNumber,
      organisationType,
      businessActivity,
      // If you uncommented relations in schema.prisma, pass IDs here
      // aadhaarDetailsId: otpRecord.aadhaarDetailsId,
      // panDetailsId: panRecord.id,
    });

    res.status(200).json({ success: true, message: 'Udyam Registration submitted successfully!' });
  } catch (error: any) {
    console.error('Error in submitUdyamForm controller:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

// GET /api/pincode-lookup?pin={PINCODE}
export const lookupPincode = async (req: Request, res: Response) => {
  const pin = req.query.pin as string;

  console.log(`Backend: Received pincode lookup request for PIN: ${pin}`); // Debugging log

  if (!pin || !/^\d{6}$/.test(pin)) {
    console.log('Backend: Invalid PIN code format received.'); // Debugging log
    return res.status(400).json({ success: false, message: 'Invalid PIN code format.' });
  }

  try {
    console.log(`Backend: Calling external API: https://api.postalpincode.in/pincode/${pin}`); // Debugging log
    const response = await axios.get(`https://api.postalpincode.in/pincode/${pin}`);
    const data = response.data;

    console.log('Backend: Response from external API:', JSON.stringify(data, null, 2)); // Detailed debugging log

    // The Postalpincode.in API returns an array.
    // The first element of the array contains the status and PostOffice details.
    if (data && data[0] && data[0].Status === 'Success' && data[0].PostOffice && data[0].PostOffice.length > 0) {
      const postOffice = data[0].PostOffice[0]; // Get the first Post Office entry
      const city = postOffice.District; // Often District is used as City
      const state = postOffice.State;

      console.log(`Backend: Found City: ${city}, State: ${state} for PIN: ${pin}`); // Debugging log
      res.status(200).json({ success: true, city, state });
    } else {
      console.log(`Backend: PIN code details not found for PIN: ${pin}. External API status: ${data ? data[0]?.Status : 'No data'}`); // Debugging log
      res.status(404).json({ success: false, message: 'PIN code details not found.' });
    }
  } catch (error: any) {
    console.error('Backend: Error in lookupPincode controller (external API call):', error); // Debugging log
    // Handle specific Axios errors for better debugging
    if (axios.isAxiosError(error) && error.response) {
      console.error('Backend: Postalpincode API Error Response Data:', error.response.data);
      console.error('Backend: Postalpincode API Error Status:', error.response.status);
    } else if (error instanceof Error) {
        console.error('Backend: Generic Error Message:', error.message);
    }
    res.status(500).json({ success: false, message: 'Failed to fetch PIN code details from external API.' });
  }
};