// src/services/aadhaarService.ts
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

export const aadhaarService = {
  /**
   * Generates and stores an OTP for a given Aadhaar number.
   * @param aadhaarNumber The Aadhaar number.
   * @param nameAsPerAadhaar Name associated with Aadhaar.
   * @param pinCode PIN Code associated with Aadhaar.
   * @returns The generated OTP (for logging/testing purposes).
   */
  generateAndStoreOtp: async (aadhaarNumber: string, nameAsPerAadhaar: string, pinCode: string): Promise<string> => {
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

    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // OTP valid for 5 minutes

    // Store OTP in database, linking to AadhaarDetails
    await prisma.otpRecord.upsert({
      where: {
        aadhaarNumber_otp: { // Unique constraint on aadhaarNumber and otp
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
  verifyOtp: async (aadhaarNumber: string, otp: string): Promise<boolean> => {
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
  findLatestVerifiedOtp: async (aadhaarNumber: string) => {
    return prisma.otpRecord.findFirst({
      where: {
        aadhaarNumber: aadhaarNumber,
        isVerified: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  },
};