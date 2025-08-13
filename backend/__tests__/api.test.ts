// backend/__tests__/api.test.ts
import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import apiRoutes from '../src/routes/api';
import { aadhaarService } from '../src/services/aadhaarService';
import { panService } from '../src/services/panService';
import { udyamService } from '../src/services/udyamService';
import axios from 'axios';

// Mock PrismaClient and services to prevent actual DB calls and external API calls
jest.mock('@prisma/client', () => {
  const mockPrismaClient = {
    aadhaarDetails: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    otpRecord: {
      upsert: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    panDetails: {
      upsert: jest.fn(),
      findUnique: jest.fn(),
    },
    udyamRegistration: {
      upsert: jest.fn(),
    },
    $disconnect: jest.fn(),
  };
  return {
    PrismaClient: jest.fn(() => mockPrismaClient),
  };
});

// Services are already mocked as jest.fn() in their respective mock files
jest.mock('../src/services/aadhaarService', () => ({
  aadhaarService: {
    generateAndStoreOtp: jest.fn(),
    verifyOtp: jest.fn(),
    findLatestVerifiedOtp: jest.fn(),
  },
}));

jest.mock('../src/services/panService', () => ({
  panService: {
    storeOrUpdatePanDetails: jest.fn(),
    findPanDetails: jest.fn(),
  },
}));

jest.mock('../src/services/udyamService', () => ({
  udyamService: {
    submitUdyamRegistration: jest.fn(),
  },
}));

jest.mock('axios'); // Mock axios for external API calls (pincode lookup)

const app = express();
app.use(express.json());
app.use('/api', apiRoutes); // Mount your API routes

// Get the mocked instances and cast them correctly
const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;
const mockAadhaarService = aadhaarService as jest.Mocked<typeof aadhaarService>;
const mockPanService = panService as jest.Mocked<typeof panService>;
const mockUdyamService = udyamService as jest.Mocked<typeof udyamService>;
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('Backend API Endpoints', () => {
  beforeEach(() => {
    // Reset all mocks before each test to ensure isolation
    jest.clearAllMocks();
    // Additionally, explicitly reset the mock implementations for services
    // This is sometimes needed for mocks that might retain state or implementations
    mockAadhaarService.generateAndStoreOtp.mockReset();
    mockAadhaarService.verifyOtp.mockReset();
    mockAadhaarService.findLatestVerifiedOtp.mockReset();
    mockPanService.storeOrUpdatePanDetails.mockReset();
    mockPanService.findPanDetails.mockReset(); // Explicitly reset this one
    mockUdyamService.submitUdyamRegistration.mockReset();
    mockedAxios.get.mockReset();
  });

  afterAll(async () => {
    // Disconnect Prisma client after all tests are done
    await mockPrisma.$disconnect();
  });

  describe('POST /api/generate-otp', () => {
    it('should generate OTP and return success for valid data', async () => {
      mockAadhaarService.generateAndStoreOtp.mockResolvedValueOnce('123456');

      const res = await request(app)
        .post('/api/generate-otp')
        .send({
          aadhaarNumber: '123456789012',
          nameAsPerAadhaar: 'Test User',
          pinCode: '110001',
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('OTP sent successfully!');
      expect(mockAadhaarService.generateAndStoreOtp).toHaveBeenCalledWith('123456789012', 'Test User', '110001');
    });

    it('should return 400 for invalid Aadhaar number', async () => {
      const res = await request(app)
        .post('/api/generate-otp')
        .send({
          aadhaarNumber: '123', // Invalid
          nameAsPerAadhaar: 'Test User',
          pinCode: '110001',
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Validation failed');
      expect(res.body.errors).toContain('Invalid format for aadhaarNumber.');
      expect(mockAadhaarService.generateAndStoreOtp).not.toHaveBeenCalled();
    });
  });

  describe('POST /api/verify-otp', () => {
    it('should verify OTP and return success for valid OTP', async () => {
      mockAadhaarService.verifyOtp.mockResolvedValueOnce(true);

      const res = await request(app)
        .post('/api/verify-otp')
        .send({
          aadhaarNumber: '123456789012',
          otp: '123456',
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('OTP verified successfully!');
      expect(mockAadhaarService.verifyOtp).toHaveBeenCalledWith('123456789012', '123456');
    });

    it('should return 400 for invalid OTP', async () => {
      mockAadhaarService.verifyOtp.mockResolvedValueOnce(false);

      const res = await request(app)
        .post('/api/verify-otp')
        .send({
          aadhaarNumber: '123456789012',
          otp: '000000', // Invalid OTP
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid or expired OTP.');
      expect(mockAadhaarService.verifyOtp).toHaveBeenCalledWith('123456789012', '000000');
    });
  });

  describe('POST /api/validate-pan', () => {
    it('should validate PAN and return success for valid data', async () => {
      mockPanService.storeOrUpdatePanDetails.mockResolvedValueOnce({
        id: 'pan-id-1',
        panNumber: 'ABCDE1234F',
        nameAsPerPan: 'Pan Holder Name',
        dobOrDoiAsPerPan: new Date('2000-01-01T00:00:00.000Z'),
        consentPan: true,
        isPanValidated: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post('/api/validate-pan')
        .send({
          panNumber: 'ABCDE1234F',
          nameAsPerPan: 'Pan Holder Name',
          dobOrDoiAsPerPan: '2000-01-01',
          consentPan: true,
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('PAN details validated successfully!');
      expect(mockPanService.storeOrUpdatePanDetails).toHaveBeenCalledWith(
        expect.objectContaining({
          panNumber: 'ABCDE1234F',
          dobOrDoiAsPerPan: expect.any(Date),
          consentPan: true,
        })
      );
    });

    it('should return 400 for invalid PAN format', async () => {
      const res = await request(app)
        .post('/api/validate-pan')
        .send({
          panNumber: 'INVALID', // Invalid format
          nameAsPerPan: 'Pan Holder Name',
          dobOrDoiAsPerPan: '2000-01-01',
          consentPan: true,
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toContain('Invalid format for panNumber.');
    });
  });

  describe('POST /api/submit-udyam-form', () => {
    it('should submit form and return success for valid data and verified steps', async () => {
      mockAadhaarService.findLatestVerifiedOtp.mockResolvedValueOnce({
        id: 'otp-id-1',
        aadhaarNumber: '123456789012',
        createdAt: new Date(),
        otp: '123456',
        expiresAt: new Date(),
        isVerified: true,
      });
      mockPanService.findPanDetails.mockResolvedValueOnce({
        id: 'pan-id-2',
        panNumber: 'ABCDE1234F',
        nameAsPerPan: 'Pan Name',
        dobOrDoiAsPerPan: new Date('2000-01-01T00:00:00.000Z'),
        consentPan: true,
        isPanValidated: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockUdyamService.submitUdyamRegistration.mockResolvedValueOnce({
        id: 'udyam-id-3',
        udyamRegistrationNumber: 'UDYAM-AA-01-1234567',
        organisationType: 'proprietorship',
        businessActivity: 'manufacturing',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post('/api/submit-udyam-form')
        .send({
          aadhaarNumber: '123456789012',
          nameAsPerAadhaar: 'Aadhaar Name',
          pinCode: '110001',
          city: 'SomeCity',
          state: 'SomeState',
          panNumber: 'ABCDE1234F',
          nameAsPerPan: 'Pan Name',
          dobOrDoiAsPerPan: '2000-01-01',
          consentPan: true,
          udyamRegistrationNumber: 'UDYAM-AA-01-1234567',
          organisationType: 'proprietorship',
          businessActivity: 'manufacturing',
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Udyam Registration submitted successfully!');
      expect(mockUdyamService.submitUdyamRegistration).toHaveBeenCalledWith(
        expect.objectContaining({
          udyamRegistrationNumber: 'UDYAM-AA-01-1234567',
        })
      );
    });

    it('should return 400 if Aadhaar not verified', async () => {
      mockAadhaarService.findLatestVerifiedOtp.mockResolvedValueOnce(null); // Not verified
      mockPanService.findPanDetails.mockResolvedValueOnce({
        id: 'pan-id-2',
        panNumber: 'ABCDE1234F',
        nameAsPerPan: 'Pan Name',
        dobOrDoiAsPerPan: new Date('2000-01-01T00:00:00.000Z'),
        consentPan: true,
        isPanValidated: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }); // PAN is valid

      const res = await request(app)
        .post('/api/submit-udyam-form')
        .send({
          aadhaarNumber: '123456789012',
          panNumber: 'ABCDE1234F',
          udyamRegistrationNumber: 'UDYAM-AA-01-1234567',
          organisationType: 'proprietorship',
          businessActivity: 'manufacturing',
          nameAsPerAadhaar: 'Aadhaar Name', pinCode: '110001', city: 'SomeCity', state: 'SomeState', nameAsPerPan: 'Pan Name', dobOrDoiAsPerPan: '2000-01-01', consentPan: true
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Aadhaar not verified via OTP.');
    });

    it('should return 400 if PAN not validated', async () => {
      mockAadhaarService.findLatestVerifiedOtp.mockResolvedValueOnce({
        id: 'otp-id-1',
        aadhaarNumber: '123456789012',
        createdAt: new Date(),
        otp: '123456',
        expiresAt: new Date(),
        isVerified: true,
      }); // Aadhaar is verified
      // THIS IS THE CRITICAL MOCK: Ensure it explicitly returns null for findPanDetails
      mockPanService.findPanDetails.mockResolvedValueOnce(null);

      const res = await request(app)
        .post('/api/submit-udyam-form')
        .send({
          aadhaarNumber: '123456789012',
          panNumber: 'ABCDE1234F',
          udyamRegistrationNumber: 'UDYAM-AA-01-1234567',
          organisationType: 'proprietorship',
          businessActivity: 'manufacturing',
          nameAsPerAadhaar: 'Aadhaar Name', pinCode: '110001', city: 'SomeCity', state: 'SomeState', nameAsPerPan: 'Pan Name', dobOrDoiAsPerPan: '2000-01-01', consentPan: true
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('PAN not validated.');
    });
  });

  describe('GET /api/pincode-lookup', () => {
    it('should return city and state for a valid PIN code', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: [
          {
            Status: 'Success',
            PostOffice: [{ District: 'Bengaluru', State: 'Karnataka' }],
          },
        ],
      });

      const res = await request(app).get('/api/pincode-lookup?pin=560001');

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.city).toBe('Bengaluru');
      expect(res.body.state).toBe('Karnataka');
      expect(mockedAxios.get).toHaveBeenCalledWith('https://api.postalpincode.in/pincode/560001');
    });

    it('should return 400 for invalid PIN code format', async () => {
      const res = await request(app).get('/api/pincode-lookup?pin=123'); // Invalid format

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid PIN code format.');
    });

    it('should return 404 if PIN code details not found', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: [{ Status: 'Error', Message: 'No records found' }],
      });

      const res = await request(app).get('/api/pincode-lookup?pin=999999');

      expect(res.statusCode).toEqual(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('PIN code details not found.');
    });

    it('should return 500 if external API call fails', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error')); // Simulate network error

      const res = await request(app).get('/api/pincode-lookup?pin=110001');

      expect(res.statusCode).toEqual(500);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Failed to fetch PIN code details from external API.');
    });
  });
});
