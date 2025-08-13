// src/services/panService.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const panService = {
  /**
   * Stores or updates PAN details after validation.
   * @param panData Object containing panNumber, nameAsPerPan, dobOrDoiAsPerPan, consentPan.
   * @returns The created/updated PanDetails record.
   */
  storeOrUpdatePanDetails: async (panData: {
    panNumber: string;
    nameAsPerPan: string;
    dobOrDoiAsPerPan: Date;
    consentPan: boolean;
  }) => {
    // In a real application, you would integrate with a third-party PAN verification API here.
    // For this assignment, the validation is simulated.
    return prisma.panDetails.upsert({
      where: { panNumber: panData.panNumber },
      update: {
        nameAsPerPan: panData.nameAsPerPan,
        dobOrDoiAsPerPan: panData.dobOrDoiAsPerPan,
        consentPan: panData.consentPan,
        isPanValidated: true, // Mark as validated after successful processing
      },
      create: {
        panNumber: panData.panNumber,
        nameAsPerPan: panData.nameAsPerPan,
        dobOrDoiAsPerPan: panData.dobOrDoiAsPerPan,
        consentPan: panData.consentPan,
        isPanValidated: true,
      },
    });
  },

  /**
   * Finds a PAN record and checks its validation status.
   * @param panNumber The PAN number to check.
   * @returns The PanDetails record or null.
   */
  findPanDetails: async (panNumber: string) => {
    return prisma.panDetails.findUnique({
      where: { panNumber: panNumber },
    });
  },
};