import nodemailer from "nodemailer";
import { ITicket, IUser, IComment } from "@/types";

const transporter = nodemailer.createTransporter({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendTicketCreatedEmail(
  ticket: ITicket,
  client: IUser
): Promise<void> {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: client.email,
      subject: `Ticket #${ticket._id} creado exitosamente`,
      html: `
        <h2>¡Tu ticket ha sido creado!</h2>
        <p>Hola ${client.name},</p>
        <p>Tu ticket de soporte ha sido registrado exitosamente.</p>
        <h3>Detalles del Ticket:</h3>
        <ul>
          <li><strong>ID:</strong> ${ticket._id}</li>
          <li><strong>Título:</strong> ${ticket.title}</li>
          <li><strong>Prioridad:</strong> ${ticket.priority}</li>
          <li><strong>Estado:</strong> ${ticket.status}</li>
        </ul>
        <p>Nuestro equipo revisará tu ticket y te responderá pronto.</p>
        <p>Saludos,<br/>Equipo de HelpDeskPro</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✉️ Email enviado a ${client.email} por ticket creado`);
  } catch (error) {
    console.error("❌ Error enviando email de ticket creado:", error);
  }
}

export async function sendAgentCommentEmail(
  ticket: ITicket,
  client: IUser,
  comment: IComment,
  agent: IUser
): Promise<void> {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: client.email,
      subject: `Nuevo comentario en Ticket #${ticket._id}`,
      html: `
        <h2>Nuevo comentario de nuestro equipo</h2>
        <p>Hola ${client.name},</p>
        <p><strong>${agent.name}</strong> ha respondido a tu ticket:</p>
        <div style="background: #f5f5f5; padding: 15px; border-left: 4px solid #3b82f6; margin: 20px 0;">
          <p style="margin: 0;">${comment.message}</p>
        </div>
        <h3>Detalles del Ticket:</h3>
        <ul>
          <li><strong>ID:</strong> ${ticket._id}</li>
          <li><strong>Título:</strong> ${ticket.title}</li>
          <li><strong>Estado:</strong> ${ticket.status}</li>
        </ul>
        <p>Puedes responder iniciando sesión en HelpDeskPro.</p>
        <p>Saludos,<br/>Equipo de HelpDeskPro</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✉️ Email enviado a ${client.email} por comentario de agente`);
  } catch (error) {
    console.error("❌ Error enviando email de comentario:", error);
  }
}

export async function sendTicketClosedEmail(
  ticket: ITicket,
  client: IUser
): Promise<void> {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: client.email,
      subject: `Ticket #${ticket._id} ha sido cerrado`,
      html: `
        <h2>Tu ticket ha sido cerrado</h2>
        <p>Hola ${client.name},</p>
        <p>Te informamos que tu ticket ha sido cerrado.</p>
        <h3>Detalles del Ticket:</h3>
        <ul>
          <li><strong>ID:</strong> ${ticket._id}</li>
          <li><strong>Título:</strong> ${ticket.title}</li>
          <li><strong>Estado:</strong> ${ticket.status}</li>
        </ul>
        <p>Si necesitas más ayuda, no dudes en crear un nuevo ticket.</p>
        <p>Gracias por usar HelpDeskPro.</p>
        <p>Saludos,<br/>Equipo de HelpDeskPro</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✉️ Email enviado a ${client.email} por ticket cerrado`);
  } catch (error) {
    console.error("❌ Error enviando email de ticket cerrado:", error);
  }
}

export async function sendUnrespondedTicketsAlert(
  tickets: ITicket[],
  agentEmails: string[]
): Promise<void> {
  try {
    if (tickets.length === 0 || agentEmails.length === 0) {
      return;
    }

    const ticketsList = tickets
      .map(
        (t) => `
      <li>
        <strong>ID:</strong> ${t._id}<br/>
        <strong>Título:</strong> ${t.title}<br/>
        <strong>Prioridad:</strong> ${t.priority}<br/>
        <strong>Estado:</strong> ${t.status}
      </li>
    `
      )
      .join("");

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: agentEmails.join(", "),
      subject: `⚠️ Alerta: ${tickets.length} ticket(s) sin respuesta`,
      html: `
        <h2>⚠️ Tickets sin respuesta detectados</h2>
        <p>Los siguientes tickets no han recibido respuesta en las últimas 24 horas:</p>
        <ul style="list-style: none; padding: 0;">
          ${ticketsList}
        </ul>
        <p>Por favor, revisa estos tickets y proporciona una respuesta.</p>
        <p>Sistema HelpDeskPro - Monitoreo Automático</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(
      `✉️ Alerta enviada a agentes por ${tickets.length} ticket(s) sin respuesta`
    );
  } catch (error) {
    console.error("❌ Error enviando alerta de tickets sin respuesta:", error);
  }
}