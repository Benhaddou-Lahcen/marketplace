"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const errorHandler_1 = require("./middlewares/errorHandler");
const logger_1 = __importDefault(require("./config/logger"));
const jobs_1 = require("./jobs");
// Import routes
const auth_1 = __importDefault(require("./routes/auth"));
const items_1 = __importDefault(require("./routes/items"));
const categories_1 = __importDefault(require("./routes/categories"));
const reservations_1 = __importDefault(require("./routes/reservations"));
const reviews_1 = __importDefault(require("./routes/reviews"));
const damages_1 = __importDefault(require("./routes/damages"));
const admin_1 = __importDefault(require("./routes/admin"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const webhooks_1 = __importDefault(require("./routes/webhooks"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Webhook route AVANT le middleware express.json() (Stripe a besoin du raw body)
app.use('/api/webhooks', webhooks_1.default);
// Middlewares globaux
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, morgan_1.default)('combined', {
    stream: { write: (message) => logger_1.default.info(message.trim()) },
}));
// Rate limiting
const limiter = (0, express_rate_limit_1.default)({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    message: 'Too many requests from this IP',
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', limiter);
// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});
// Routes API
app.use('/api/auth', auth_1.default);
app.use('/api/items', items_1.default);
app.use('/api/categories', categories_1.default);
app.use('/api/reservations', reservations_1.default);
app.use('/api/reviews', reviews_1.default);
app.use('/api/damages', damages_1.default);
app.use('/api/admin', admin_1.default);
app.use('/api/notifications', notifications_1.default);
// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.originalUrl,
    });
});
// Error Handler
app.use(errorHandler_1.errorHandler);
// Graceful shutdown
process.on('SIGTERM', () => {
    logger_1.default.info('SIGTERM signal received: closing HTTP server');
    process.exit(0);
});
process.on('SIGINT', () => {
    logger_1.default.info('SIGINT signal received: closing HTTP server');
    process.exit(0);
});
// Démarrage du serveur
app.listen(PORT, () => {
    logger_1.default.info(`🚀 Server running on port ${PORT}`);
    logger_1.default.info(`📍 Environment: ${process.env.NODE_ENV}`);
    logger_1.default.info(`🌐 API URL: ${process.env.API_URL}`);
    logger_1.default.info(`🔗 Health check: ${process.env.API_URL}/health`);
    // Démarrer les jobs planifiés
    if (process.env.NODE_ENV !== 'test') {
        (0, jobs_1.startAllJobs)();
    }
});
exports.default = app;
//# sourceMappingURL=index.js.map