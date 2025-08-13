"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.udyamService = void 0;
// src/services/udyamService.ts
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
exports.udyamService = {
    /**
     * Submits the final Udyam registration form data.
     * @param udyamData Object containing all Udyam registration details.
     * @returns The created/updated UdyamRegistration record.
     */
    submitUdyamRegistration: async (udyamData) => {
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
