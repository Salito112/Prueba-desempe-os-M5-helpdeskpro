import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Comment from "@/models/Comment";
import Ticket from "@/models/Ticket";
import User from "@/models/User";
import { getUserFromToken } from "@/lib/auth";
import { sendAgentCommentEmail } from "@/services/emailService";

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
    const ticketId = searchParams.get("ticketId");

    if (!ticketId) {
      return NextResponse.json(
        { success: false, error: "ticketId es requerido" },
        { status: 400 }
      );
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return NextResponse.json(
        { success: false, error: "Ticket no encontrado" },
        { status: 404 }
      );
    }

    if (
      userData.role === "client" &&
      ticket.createdBy.toString() !== userData.userId
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "No tienes permiso para ver estos comentarios",
        },
        { status: 403 }
      );
    }

    const comments = await Comment.find({ ticketId })
      .populate("author", "name email role")
      .sort({ createdAt: 1 });

    return NextResponse.json({
      success: true,
      data: comments,
    });
  } catch (error: any) {
    console.error("Error obteniendo comentarios:", error);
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
    const { ticketId, message } = body;

    if (!ticketId || !message) {
      return NextResponse.json(
        { success: false, error: "ticketId y message son requeridos" },
        { status: 400 }
      );
    }

    if (message.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "El mensaje no puede estar vacío" },
        { status: 400 }
      );
    }

    const ticket = await Ticket.findById(ticketId).populate(
      "createdBy",
      "name email"
    );
    if (!ticket) {
      return NextResponse.json(
        { success: false, error: "Ticket no encontrado" },
        { status: 404 }
      );
    }

    if (
      userData.role === "client" &&
      ticket.createdBy._id.toString() !== userData.userId
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "No tienes permiso para comentar en este ticket",
        },
        { status: 403 }
      );
    }

    const comment = await Comment.create({
      ticketId,
      author: userData.userId,
      message: message.trim(),
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      "author",
      "name email role"
    );

    if (userData.role === "agent" && populatedComment) {
      const agent = await User.findById(userData.userId);
      const client = await User.findById(ticket.createdBy._id);
      if (agent && client) {
        await sendAgentCommentEmail(ticket, client, populatedComment, agent);
      }
    }

    return NextResponse.json({
      success: true,
      data: populatedComment,
      message: "Comentario creado exitosamente",
    });
  } catch (error: any) {
    console.error("Error creando comentario:", error);
    return NextResponse.json(
      { success: false, error: "Error en el servidor" },
      { status: 500 }
    );
  }
}