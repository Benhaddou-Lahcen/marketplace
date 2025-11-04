import { startPaymentCaptureJob } from './paymentCapture';
import { startDepositReleaseJob } from './depositRelease';
import logger from '../config/logger';

export const startAllJobs = () => {
  logger.info('🚀 Starting scheduled jobs...');
  
  startPaymentCaptureJob();
  startDepositReleaseJob();
  
  logger.info('✅ All jobs started successfully');
};
