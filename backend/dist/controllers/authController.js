"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAvatar = exports.updateProfile = exports.getMe = exports.login = exports.register = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = __importDefault(require("../config/database"));
const errors_1 = require("../utils/errors");
const asyncHandler_1 = require("../utils/asyncHandler");
const stripeService_1 = require("../services/stripeService");
const emailService_1 = require("../services/emailService");
exports.register = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { email, password, firstName, lastName, phone } = req.body;
    // Vérifier si l'utilisateur existe
    const existingUser = await database_1.default.user.findUnique({ where: { email } });
    if (existingUser) {
        throw new errors_1.BadRequestError('Email already registered');
    }
    // Hasher le mot de passe
    const hashedPassword = await bcrypt_1.default.hash(password, 10);
    // Créer un customer Stripe
    const stripeCustomerId = await (0, stripeService_1.createCustomer)(email, `${firstName} ${lastName}`);
    // Créer l'utilisateur
    const user = await database_1.default.user.create({
        data: {
            email,
            password: hashedPassword,
            firstName,
            lastName,
            phone,
            stripeCustomerId,
        },
    });
    // Envoyer email de bienvenue (async, pas besoin d'attendre)
    (0, emailService_1.sendWelcomeEmail)(email, firstName).catch(console.error);
    // Générer JWT
    const token = jsonwebtoken_1.default.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' } // forcer le type compatible
    );
    res.status(201).json({
        success: true,
        data: {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
            token,
        },
    });
});
exports.login = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { email, password } = req.body;
    // Trouver l'utilisateur
    const user = await database_1.default.user.findUnique({ where: { email } });
    if (!user) {
        throw new errors_1.UnauthorizedError('Invalid credentials');
    }
    // Vérifier le statut
    if (user.status !== 'ACTIVE') {
        throw new errors_1.UnauthorizedError('Account suspended or banned');
    }
    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
    if (!isPasswordValid) {
        throw new errors_1.UnauthorizedError('Invalid credentials');
    }
    // Générer JWT
    const token = jsonwebtoken_1.default.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' } // forcer le type compatible
    );
    res.json({
        success: true,
        data: {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                avatar: user.avatar,
            },
            token,
        },
    });
});
exports.getMe = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const user = await database_1.default.user.findUnique({
        where: { id: req.user.id },
        select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            avatar: true,
            role: true,
            status: true,
            createdAt: true,
        },
    });
    res.json({
        success: true,
        data: user,
    });
});
exports.updateProfile = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { firstName, lastName, phone } = req.body;
    const user = await database_1.default.user.update({
        where: { id: req.user.id },
        data: { firstName, lastName, phone },
        select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            avatar: true,
        },
    });
    res.json({
        success: true,
        data: user,
    });
});
exports.updateAvatar = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.file) {
        throw new errors_1.BadRequestError('No file uploaded');
    }
    const { uploadImage } = require('../services/uploadService');
    const avatarUrl = await uploadImage(req.file, 'avatars');
    const user = await database_1.default.user.update({
        where: { id: req.user.id },
        data: { avatar: avatarUrl },
        select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatar: true,
        },
    });
    res.json({
        success: true,
        data: user,
    });
});
//# sourceMappingURL=authController.js.map