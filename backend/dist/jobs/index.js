"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startAllJobs = void 0;
const paymentCapture_1 = require("./paymentCapture");
const depositRelease_1 = require("./depositRelease");
const logger_1 = __importDefault(require("../config/logger"));
const startAllJobs = () => {
    logger_1.default.info('🚀 Starting scheduled jobs...');
    (0, paymentCapture_1.startPaymentCaptureJob)();
    (0, depositRelease_1.startDepositReleaseJob)();
    logger_1.default.info('✅ All jobs started successfully');
};
exports.startAllJobs = startAllJobs;
//# sourceMappingURL=index.js.map