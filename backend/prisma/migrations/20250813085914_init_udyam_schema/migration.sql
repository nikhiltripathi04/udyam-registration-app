-- CreateTable
CREATE TABLE "public"."AadhaarDetails" (
    "id" TEXT NOT NULL,
    "aadhaarNumber" TEXT NOT NULL,
    "nameAsPerAadhaar" TEXT NOT NULL,
    "pinCode" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AadhaarDetails_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."OtpRecord" (
    "id" TEXT NOT NULL,
    "otp" TEXT NOT NULL,
    "aadhaarNumber" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OtpRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PanDetails" (
    "id" TEXT NOT NULL,
    "panNumber" TEXT NOT NULL,
    "nameAsPerPan" TEXT NOT NULL,
    "dobOrDoiAsPerPan" TIMESTAMP(3) NOT NULL,
    "consentPan" BOOLEAN NOT NULL,
    "isPanValidated" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PanDetails_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UdyamRegistration" (
    "id" TEXT NOT NULL,
    "udyamRegistrationNumber" TEXT NOT NULL,
    "organisationType" TEXT NOT NULL,
    "businessActivity" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UdyamRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AadhaarDetails_aadhaarNumber_key" ON "public"."AadhaarDetails"("aadhaarNumber");

-- CreateIndex
CREATE UNIQUE INDEX "OtpRecord_aadhaarNumber_otp_key" ON "public"."OtpRecord"("aadhaarNumber", "otp");

-- CreateIndex
CREATE UNIQUE INDEX "PanDetails_panNumber_key" ON "public"."PanDetails"("panNumber");

-- CreateIndex
CREATE UNIQUE INDEX "UdyamRegistration_udyamRegistrationNumber_key" ON "public"."UdyamRegistration"("udyamRegistrationNumber");

-- AddForeignKey
ALTER TABLE "public"."OtpRecord" ADD CONSTRAINT "OtpRecord_aadhaarNumber_fkey" FOREIGN KEY ("aadhaarNumber") REFERENCES "public"."AadhaarDetails"("aadhaarNumber") ON DELETE RESTRICT ON UPDATE CASCADE;
