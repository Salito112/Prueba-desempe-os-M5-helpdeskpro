"use client";

import React, { useState } from "react";
import { ITicket, IUser, TicketStatus, TicketPriority } from "@/types";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { useAuth } from "@/contexts/AuthContext";

interface TicketDetailProps {
  ticket: ITicket;
  onUpdate: (updates: Partial<ITicket>) => Promise<void>;
  onClose?: () => void;
}

export default function TicketDetail({
  ticket,
  onUpdate,
  onClose,
}: TicketDetailProps) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState(ticket.status);
  const [priority, setPriority] = useState(ticket.priority);
  const [loading, setLoading] = useState(false);

  const createdBy = ticket.createdBy as IUser;
  const assignedTo = ticket.assignedTo as IUser | undefined;
  const isAgent = user?.role === "agent";

  const handleSave = async () => {
    setLoading(true);
    try {
      await onUpdate({ status, priority });
      setEditing(false);
    } catch (error) {
      console.error("Error actualizando ticket:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {ticket.title}
          </h2>
          <div className="flex gap-2">
            <Badge type="status" value={status} />
            <Badge type="priority" value={priority} />
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      <div className="space-y-4 mb-6">
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-1">
            Descripción
          </h3>
          <p className="text-gray-600">{ticket.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">
              Creado por
            </h3>
            <p className="text-gray-600">{createdBy?.name || "Desconocido"}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">
              Asignado a
            </h3>
            <p className="text-gray-600">
              {assignedTo?.name || "Sin asignar"}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">
              Fecha de creación
            </h3>
            <p className="text-gray-600">
              {new Date(ticket.createdAt).toLocaleString("es-ES")}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">
              Última actualización
            </h3>
            <p className="text-gray-600">
              {new Date(ticket.updatedAt).toLocaleString("es-ES")}
            </p>
          </div>
        </div>
      </div>

      {isAgent && (
        <div className="border-t pt-6">
          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TicketStatus)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="open">Abierto</option>
                  <option value="in_progress">En Progreso</option>
                  <option value="resolved">Resuelto</option>
                  <option value="closed">Cerrado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prioridad
                </label>
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as TicketPriority)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Baja</option>
                  <option value="medium">Media</option>
                  <option value="high">Alta</option>
                </select>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleSave} disabled={loading}>
                  {loading ? "Guardando..." : "Guardar"}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditing(false);
                    setStatus(ticket.status);
                    setPriority(ticket.priority);
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <Button onClick={() => setEditing(true)}>Editar Ticket</Button>
          )}
        </div>
      )}
    </div>
  );
}