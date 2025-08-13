"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/api.ts
const express_1 = require("express");
const udyamController_1 = require("../controllers/udyamController");
const router = (0, express_1.Router)();
router.post('/generate-otp', udyamController_1.generateOtp);
router.post('/verify-otp', udyamController_1.verifyOtp);
router.post('/validate-pan', udyamController_1.validatePan);
router.post('/submit-udyam-form', udyamController_1.submitUdyamForm);
exports.default = router;
