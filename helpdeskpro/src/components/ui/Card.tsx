import React from "react";
import { ITicket, IUser } from "@/types";
import Badge from "./Badge";
import Button from "./Button";

interface CardProps {
  ticket: ITicket;
  onView: (id: string) => void;
  showActions?: boolean;
}

export default function Card({ ticket, onView, showActions = true }: CardProps) {
  const createdBy = ticket.createdBy as IUser;
  const assignedTo = ticket.assignedTo as IUser | undefined;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-gray-900 flex-1">
          {ticket.title}
        </h3>
        <div className="flex gap-2 ml-3">
          <Badge type="status" value={ticket.status} />
          <Badge type="priority" value={ticket.priority} />
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
        {ticket.description}
      </p>

      <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-4">
        <div>
          <span className="font-medium">Creado por:</span> {createdBy?.name || "Desconocido"}
        </div>
        {assignedTo && (
          <div>
            <span className="font-medium">Asignado a:</span> {assignedTo.name}
          </div>
        )}
        <div>
          <span className="font-medium">Fecha:</span>{" "}
          {new Date(ticket.createdAt).toLocaleDateString("es-ES")}
        </div>
      </div>

      {showActions && (
        <div className="flex justify-end">
          <Button size="sm" onClick={() => onView(ticket._id)}>
            Ver Detalles
          </Button>
        </div>
      )}
    </div>
  );
}