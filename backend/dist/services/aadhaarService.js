"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aadhaarService = void 0;
// src/services/aadhaarService.ts
const client_1 = require("@prisma/client");
const crypto_1 = __importDefault(require("crypto"));
const prisma = new client_1.PrismaClient();
exports.aadhaarService = {
    /**
     * Generates and stores an OTP for a given Aadhaar number.
     * @param aadhaarNumber The Aadhaar number.
     * @param nameAsPerAadhaar Name associated with Aadhaar.
     * @param pinCode PIN Code associated with Aadhaar.
     * @returns The generated OTP (for logging/testing purposes).
     */
    generateAndStoreOtp: async (aadhaarNumber, nameAsPerAadhaar, pinCode) => {
        // Ensure Aadhaar record exists or create it
        await prisma.aadhaarDetails.upsert({
            where: { aadhaarNumber: aadhaarNumber },
            update: { nameAsPerAadhaar, pinCode }, // Update if exists
            create: {
                aadhaarNumber,
                nameAsPerAadhaar,
                pinCode,
                city: '', // Frontend will update this via PostPin mock
                state: '', // Frontend will update this via PostPin mock
            },
        });
        const otp = crypto_1.default.randomInt(100000, 999999).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // OTP valid for 5 minutes
        // Store OTP in database, linking to AadhaarDetails
        await prisma.otpRecord.upsert({
            where: {
                aadhaarNumber_otp: {
                    aadhaarNumber: aadhaarNumber,
                    otp: otp // Use the generated OTP
                }
            },
            update: {
                otp: otp, // Update OTP if record exists
                expiresAt: expiresAt,
                isVerified: false
            },
            create: {
                otp: otp,
                aadhaarNumber: aadhaarNumber,
                expiresAt: expiresAt,
                isVerified: false
            }
        });
        return otp;
    },
    /**
     * Verifies an OTP against the stored record.
     * @param aadhaarNumber The Aadhaar number.
     * @param otp The OTP to verify.
     * @returns True if OTP is valid and not expired, false otherwise.
     */
    verifyOtp: async (aadhaarNumber, otp) => {
        const otpRecord = await prisma.otpRecord.findFirst({
            where: {
                aadhaarNumber: aadhaarNumber,
                otp: otp,
                expiresAt: {
                    gt: new Date(), // OTP has not expired
                },
                isVerified: false, // Not already verified
            },
            orderBy: {
                createdAt: 'desc' // Get the latest OTP
            }
        });
        if (otpRecord) {
            // Mark OTP as verified
            await prisma.otpRecord.update({
                where: { id: otpRecord.id },
                data: { isVerified: true },
            });
            return true;
        }
        return false;
    },
    /**
     * Finds the latest verified OTP record for an Aadhaar number.
     * @param aadhaarNumber The Aadhaar number.
     * @returns The latest verified OtpRecord or null.
     */
    findLatestVerifiedOtp: async (aadhaarNumber) => {
        return prisma.otpRecord.findFirst({
            where: {
                aadhaarNumber: aadhaarNumber,
                isVerified: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    },
};
