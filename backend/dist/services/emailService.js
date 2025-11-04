"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendNewReservationEmail = exports.sendReservationConfirmedEmail = exports.sendWelcomeEmail = exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const handlebars_1 = __importDefault(require("handlebars"));
const logger_1 = __importDefault(require("../config/logger"));
const transporter = nodemailer_1.default.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
    },
});
// Templates Handlebars
const templates = {
    welcome: `
    <h1>Bienvenue {{firstName}} !</h1>
    <p>Merci de vous être inscrit sur notre plateforme de location P2P.</p>
    <p>Vous pouvez maintenant commencer à louer ou mettre en location vos biens.</p>
  `,
    reservationConfirmed: `
    <h1>Réservation confirmée</h1>
    <p>Bonjour {{firstName}},</p>
    <p>Votre réservation pour <strong>{{itemTitle}}</strong> est confirmée.</p>
    <p>Dates: du {{startDate}} au {{endDate}}</p>
    <p>Montant total: {{totalPrice}}€</p>
  `,
    newReservation: `
    <h1>Nouvelle réservation pour votre bien</h1>
    <p>Bonjour {{firstName}},</p>
    <p>Vous avez reçu une nouvelle réservation pour <strong>{{itemTitle}}</strong>.</p>
    <p>Dates: du {{startDate}} au {{endDate}}</p>
    <p>Locataire: {{renterName}}</p>
  `,
    depositReleased: `
    <h1>Caution libérée</h1>
    <p>Bonjour {{firstName}},</p>
    <p>Votre caution de {{depositAmount}}€ a été libérée.</p>
    <p>Réservation: {{itemTitle}}</p>
  `,
    damageReported: `
    <h1>Dommage signalé</h1>
    <p>Bonjour {{firstName}},</p>
    <p>Un dommage a été signalé sur votre réservation: <strong>{{itemTitle}}</strong>.</p>
    <p>Montant déduit de la caution: {{deductionAmount}}€</p>
    <p>Description: {{description}}</p>
  `,
};
const sendEmail = async (options) => {
    try {
        const template = handlebars_1.default.compile(templates[options.template]);
        const html = template(options.context);
        await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: options.to,
            subject: options.subject,
            html,
        });
        logger_1.default.info(`Email sent to ${options.to}: ${options.subject}`);
    }
    catch (error) {
        logger_1.default.error('Email sending failed:', error);
        throw error;
    }
};
exports.sendEmail = sendEmail;
const sendWelcomeEmail = async (to, firstName) => {
    await (0, exports.sendEmail)({
        to,
        subject: 'Bienvenue sur la plateforme !',
        template: 'welcome',
        context: { firstName },
    });
};
exports.sendWelcomeEmail = sendWelcomeEmail;
const sendReservationConfirmedEmail = async (to, data) => {
    await (0, exports.sendEmail)({
        to,
        subject: 'Réservation confirmée',
        template: 'reservationConfirmed',
        context: data,
    });
};
exports.sendReservationConfirmedEmail = sendReservationConfirmedEmail;
const sendNewReservationEmail = async (to, data) => {
    await (0, exports.sendEmail)({
        to,
        subject: 'Nouvelle réservation reçue',
        template: 'newReservation',
        context: data,
    });
};
exports.sendNewReservationEmail = sendNewReservationEmail;
//# sourceMappingURL=emailService.js.map