import nodemailer from 'nodemailer';
import Handlebars from 'handlebars';
import logger from '../config/logger';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  template: string;
  context: Record<string, any>;
}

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

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    const template = Handlebars.compile(templates[options.template as keyof typeof templates]);
    const html = template(options.context);

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      html,
    });

    logger.info(`Email sent to ${options.to}: ${options.subject}`);
  } catch (error) {
    logger.error('Email sending failed:', error);
    throw error;
  }
};

export const sendWelcomeEmail = async (to: string, firstName: string) => {
  await sendEmail({
    to,
    subject: 'Bienvenue sur la plateforme !',
    template: 'welcome',
    context: { firstName },
  });
};

export const sendReservationConfirmedEmail = async (
  to: string,
  data: {
    firstName: string;
    itemTitle: string;
    startDate: string;
    endDate: string;
    totalPrice: number;
  }
) => {
  await sendEmail({
    to,
    subject: 'Réservation confirmée',
    template: 'reservationConfirmed',
    context: data,
  });
};

export const sendNewReservationEmail = async (
  to: string,
  data: {
    firstName: string;
    itemTitle: string;
    startDate: string;
    endDate: string;
    renterName: string;
  }
) => {
  await sendEmail({
    to,
    subject: 'Nouvelle réservation reçue',
    template: 'newReservation',
    context: data,
  });
};
