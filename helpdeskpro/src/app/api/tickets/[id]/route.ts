import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import User from "@/models/User";
import { getUserFromToken } from "@/lib/auth";
import { sendTicketClosedEmail } from "@/services/emailService";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const ticket = await Ticket.findById(params.id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");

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
        { success: false, error: "No tienes permiso para ver este ticket" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      data: ticket,
    });
  } catch (error: any) {
    console.error("Error obteniendo ticket:", error);
    return NextResponse.json(
      { success: false, error: "Error en el servidor" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const ticket = await Ticket.findById(params.id);
    if (!ticket) {
      return NextResponse.json(
        { success: false, error: "Ticket no encontrado" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { status, priority, assignedTo, title, description } = body;

    if (userData.role === "agent") {
      if (status) ticket.status = status;
      if (priority) ticket.priority = priority;
      if (assignedTo !== undefined) ticket.assignedTo = assignedTo;
      if (title) ticket.title = title;
      if (description) ticket.description = description;
    } else if (userData.role === "client") {
      if (ticket.createdBy.toString() !== userData.userId) {
        return NextResponse.json(
          {
            success: false,
            error: "No tienes permiso para modificar este ticket",
          },
          { status: 403 }
        );
      }
      if (title) ticket.title = title;
      if (description) ticket.description = description;
    }

    const previousStatus = ticket.status;
    await ticket.save();

    const updatedTicket = await Ticket.findById(params.id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email");

    if (
      status === "closed" &&
      previousStatus !== "closed" &&
      updatedTicket
    ) {
      const client = await User.findById(updatedTicket.createdBy._id);
      if (client) {
        await sendTicketClosedEmail(updatedTicket, client);
      }
    }

    return NextResponse.json({
      success: true,
      data: updatedTicket,
      message: "Ticket actualizado exitosamente",
    });
  } catch (error: any) {
    console.error("Error actualizando ticket:", error);
    return NextResponse.json(
      { success: false, error: "Error en el servidor" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    if (!userData || userData.role !== "agent") {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 403 }
      );
    }

    const ticket = await Ticket.findByIdAndDelete(params.id);
    if (!ticket) {
      return NextResponse.json(
        { success: false, error: "Ticket no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Ticket eliminado exitosamente",
    });
  } catch (error: any) {
    console.error("Error eliminando ticket:", error);
    return NextResponse.json(
      { success: false, error: "Error en el servidor" },
      { status: 500 }
    );
  }
}