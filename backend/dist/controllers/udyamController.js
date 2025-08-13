"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitUdyamForm = exports.validatePan = exports.verifyOtp = exports.generateOtp = void 0;
const validation_1 = require("../utils/validation");
const aadhaarService_1 = require("../services/aadhaarService");
const panService_1 = require("../services/panService");
const udyamService_1 = require("../services/udyamService");
// POST /api/generate-otp
const generateOtp = async (req, res) => {
    const { aadhaarNumber, nameAsPerAadhaar, pinCode } = req.body;
    const validationSchema = {
        aadhaarNumber: /^\d{12}$/,
        nameAsPerAadhaar: /^[A-Za-z\s.'-]+$/,
        pinCode: /^\d{6}$/,
    };
    const requiredFields = ['aadhaarNumber', 'nameAsPerAadhaar', 'pinCode'];
    const errors = (0, validation_1.validateInput)(req.body, validationSchema, requiredFields);
    if (errors.length > 0) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }
    try {
        const otp = await aadhaarService_1.aadhaarService.generateAndStoreOtp(aadhaarNumber, nameAsPerAadhaar, pinCode);
        console.log(`Generated OTP for ${aadhaarNumber}: ${otp}`); // For testing
        res.status(200).json({ success: true, message: 'OTP sent successfully!' });
    }
    catch (error) {
        console.error('Error in generateOtp controller:', error);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};
exports.generateOtp = generateOtp;
// POST /api/verify-otp
const verifyOtp = async (req, res) => {
    const { aadhaarNumber, otp } = req.body;
    const validationSchema = {
        aadhaarNumber: /^\d{12}$/,
        otp: /^\d{6}$/,
    };
    const requiredFields = ['aadhaarNumber', 'otp'];
    const errors = (0, validation_1.validateInput)(req.body, validationSchema, requiredFields);
    if (errors.length > 0) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }
    try {
        const isVerified = await aadhaarService_1.aadhaarService.verifyOtp(aadhaarNumber, otp);
        if (isVerified) {
            res.status(200).json({ success: true, message: 'OTP verified successfully!' });
        }
        else {
            res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });
        }
    }
    catch (error) {
        console.error('Error in verifyOtp controller:', error);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};
exports.verifyOtp = verifyOtp;
// POST /api/validate-pan
const validatePan = async (req, res) => {
    const { panNumber, nameAsPerPan, dobOrDoiAsPerPan, consentPan } = req.body;
    const validationSchema = {
        panNumber: /^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$/,
        nameAsPerPan: /^[A-Za-z\s.'-]+$/,
        dobOrDoiAsPerPan: (value) => !isNaN(new Date(value).getTime()),
        consentPan: (value) => value === true,
    };
    const requiredFields = ['panNumber', 'nameAsPerPan', 'dobOrDoiAsPerPan', 'consentPan'];
    const errors = (0, validation_1.validateInput)(req.body, validationSchema, requiredFields);
    if (errors.length > 0) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }
    try {
        // Convert DOB string to Date object for Prisma
        const dobDate = new Date(dobOrDoiAsPerPan);
        await panService_1.panService.storeOrUpdatePanDetails({
            panNumber,
            nameAsPerPan,
            dobOrDoiAsPerPan: dobDate,
            consentPan,
        });
        res.status(200).json({ success: true, message: 'PAN details validated successfully!' });
    }
    catch (error) {
        console.error('Error in validatePan controller:', error);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};
exports.validatePan = validatePan;
// POST /api/submit-udyam-form
const submitUdyamForm = async (req, res) => {
    const { aadhaarNumber, panNumber, udyamRegistrationNumber, organisationType, businessActivity, 
    // Include other fields needed for comprehensive validation and storage
    nameAsPerAadhaar, pinCode, city, state, nameAsPerPan, dobOrDoiAsPerPan, consentPan } = req.body;
    // Comprehensive validation for all fields
    const validationSchema = {
        aadhaarNumber: /^\d{12}$/,
        nameAsPerAadhaar: /^[A-Za-z\s.'-]+$/,
        pinCode: /^\d{6}$/,
        city: /^[A-Za-z\s.'-]+$/,
        state: /^[A-Za-z\s.'-]+$/,
        panNumber: /^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$/,
        nameAsPerPan: /^[A-Za-z\s.'-]+$/,
        dobOrDoiAsPerPan: (value) => !isNaN(new Date(value).getTime()),
        consentPan: (value) => value === true,
        udyamRegistrationNumber: /^UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}$/,
        organisationType: (value) => value !== '0' && value !== '',
        businessActivity: (value) => value !== ''
    };
    const requiredFields = [
        'aadhaarNumber', 'nameAsPerAadhaar', 'pinCode', 'city', 'state',
        'panNumber', 'nameAsPerPan', 'dobOrDoiAsPerPan', 'consentPan',
        'udyamRegistrationNumber', 'organisationType', 'businessActivity'
    ];
    const errors = (0, validation_1.validateInput)(req.body, validationSchema, requiredFields);
    if (errors.length > 0) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }
    try {
        // Perform backend verification checks (Aadhaar OTP and PAN validation status)
        const otpRecord = await aadhaarService_1.aadhaarService.findLatestVerifiedOtp(aadhaarNumber);
        if (!otpRecord) {
            return res.status(400).json({ success: false, message: 'Aadhaar not verified via OTP.' });
        }
        const panRecord = await panService_1.panService.findPanDetails(panNumber);
        if (!panRecord || !panRecord.isPanValidated) {
            return res.status(400).json({ success: false, message: 'PAN not validated.' });
        }
        // Submit Udyam Registration details
        await udyamService_1.udyamService.submitUdyamRegistration({
            udyamRegistrationNumber,
            organisationType,
            businessActivity,
            // If you uncommented relations in schema.prisma, pass IDs here
            // aadhaarDetailsId: otpRecord.aadhaarDetailsId,
            // panDetailsId: panRecord.id,
        });
        res.status(200).json({ success: true, message: 'Udyam Registration submitted successfully!' });
    }
    catch (error) {
        console.error('Error in submitUdyamForm controller:', error);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};
exports.submitUdyamForm = submitUdyamForm;
