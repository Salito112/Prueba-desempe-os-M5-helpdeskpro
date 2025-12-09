import cron from "node-cron";
import mongoose from "mongoose";
import dbConnect from "../src/lib/mongodb";
import Ticket from "../src/models/Ticket";
import User from "../src/models/User";
import Comment from "../src/models/Comment";
import { sendUnrespondedTicketsAlert } from "../src/services/emailService";
import { ITicket, IUser } from "../src/types";

async function checkUnrespondedTickets() {
  try {
    console.log("🔍 Iniciando verificación de tickets sin respuesta...");

    await dbConnect();

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const openTickets = await Ticket.find({
      status: { $in: ["open", "in_progress"] },
      createdAt: { $lt: twentyFourHoursAgo },
    }).populate("createdBy", "name email");

    if (openTickets.length === 0) {
      console.log("✅ No hay tickets sin respuesta");
      return;
    }

    const unrespondedTickets: ITicket[] = [];

    for (const ticket of openTickets) {
      const recentComments = await Comment.find({
        ticketId: ticket._id,
        createdAt: { $gte: twentyFourHoursAgo },
      });

      if (recentComments.length === 0) {
        unrespondedTickets.push(ticket);
      }
    }

    if (unrespondedTickets.length === 0) {
      console.log("✅ Todos los tickets tienen respuestas recientes");
      return;
    }

    console.log(
      `⚠️ Se encontraron ${unrespondedTickets.length} ticket(s) sin respuesta`
    );

    const agents = await User.find({ role: "agent" });
    const agentEmails = agents.map((agent) => agent.email);

    if (agentEmails.length > 0) {
      await sendUnrespondedTicketsAlert(unrespondedTickets, agentEmails);
      console.log(`✉️ Alerta enviada a ${agentEmails.length} agente(s)`);
    } else {
      console.log("⚠️ No hay agentes registrados para enviar alertas");
    }

    console.log("✅ Verificación completada");
  } catch (error) {
    console.error("❌ Error en verificación de tickets:", error);
  }
}

console.log("🚀 Iniciando Cron Job de HelpDeskPro");
console.log("⏰ El cron job se ejecutará cada 30 minutos");

cron.schedule("*/30 * * * *", async () => {
  console.log(`\n⏰ [${new Date().toLocaleString("es-ES")}] Ejecutando cron job...`);
  await checkUnrespondedTickets();
});

checkUnrespondedTickets();

process.on("SIGINT", async () => {
  console.log("\n👋 Deteniendo cron job...");
  await mongoose.connection.close();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\n👋 Deteniendo cron job...");
  await mongoose.connection.close();
  process.exit(0);
});