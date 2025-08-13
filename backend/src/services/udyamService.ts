// src/services/udyamService.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const udyamService = {
  /**
   * Submits the final Udyam registration form data.
   * @param udyamData Object containing all Udyam registration details.
   * @returns The created/updated UdyamRegistration record.
   */
  submitUdyamRegistration: async (udyamData: {
    udyamRegistrationNumber: string;
    organisationType: string;
    businessActivity: string;
    // Add optional IDs to link if relations are uncommented in schema.prisma
    // aadhaarDetailsId?: string;
    // panDetailsId?: string;
  }) => {
    return prisma.udyamRegistration.upsert({
      where: { udyamRegistrationNumber: udyamData.udyamRegistrationNumber },
      update: {
        organisationType: udyamData.organisationType,
        businessActivity: udyamData.businessActivity,
        // aadhaarDetailsId: udyamData.aadhaarDetailsId,
        // panDetailsId: udyamData.panDetailsId,
      },
      create: {
        udyamRegistrationNumber: udyamData.udyamRegistrationNumber,
        organisationType: udyamData.organisationType,
        businessActivity: udyamData.businessActivity,
        // aadhaarDetailsId: udyamData.aadhaarDetailsId,
        // panDetailsId: udyamData.panDetailsId,
      },
    });
  },
};