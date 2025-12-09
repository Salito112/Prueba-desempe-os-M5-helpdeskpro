import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import User from "@/models/User";
import { getUserFromToken } from "@/lib/auth";
import { sendTicketCreatedEmail } from "@/services/emailService";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      );
    }

    const userData = getUserFromToken(token);
    if (!userData) {
      return NextResponse.json(
        { success: false, error: "Token inválido" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const assignedTo = searchParams.get("assignedTo");

    let query: any = {};

    if (userData.role === "client") {
      query.createdBy = userData.userId;
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;

    const tickets = await Ticket.find(query)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: tickets,
    });
  } catch (error: any) {
    console.error("Error obteniendo tickets:", error);
    return NextResponse.json(
      { success: false, error: "Error en el servidor" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      );
    }

    const userData = getUserFromToken(token);
    if (!userData) {
      return NextResponse.json(
        { success: false, error: "Token inválido" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, description, priority } = body;

    if (!title || !description) {
      return NextResponse.json(
        { success: false, error: "Título y descripción son requeridos" },
        { status: 400 }
      );
    }

    if (title.trim().length < 5) {
      return NextResponse.json(
        { success: false, error: "El título debe tener al menos 5 caracteres" },
        { status: 400 }
      );
    }

    if (description.trim().length < 10) {
      return NextResponse.json(
        {
          success: false,
          error: "La descripción debe tener al menos 10 caracteres",
        },
        { status: 400 }
      );
    }

    const ticket = await Ticket.create({
      title: title.trim(),
      description: description.trim(),
      priority: priority || "medium",
      createdBy: userData.userId,
      status: "open",
    });

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");

    const client = await User.findById(userData.userId);
    if (client && populatedTicket) {
      await sendTicketCreatedEmail(populatedTicket, client);
    }

    return NextResponse.json({
      success: true,
      data: populatedTicket,
      message: "Ticket creado exitosamente",
    });
  } catch (error: any) {
    console.error("Error creando ticket:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Error en el servidor" },
      { status: 500 }
    );
  }
}