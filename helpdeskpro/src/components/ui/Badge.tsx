import React from "react";
import { TicketStatus, TicketPriority } from "@/types";

interface BadgeProps {
  type: "status" | "priority";
  value: TicketStatus | TicketPriority;
}

const statusColors: Record<TicketStatus, string> = {
  open: "bg-blue-100 text-blue-800",
  in_progress: "bg-yellow-100 text-yellow-800",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
};

const priorityColors: Record<TicketPriority, string> = {
  low: "bg-gray-100 text-gray-800",
  medium: "bg-orange-100 text-orange-800",
  high: "bg-red-100 text-red-800",
};

const statusLabels: Record<TicketStatus, string> = {
  open: "Abierto",
  in_progress: "En Progreso",
  resolved: "Resuelto",
  closed: "Cerrado",
};

const priorityLabels: Record<TicketPriority, string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
};

export default function Badge({ type, value }: BadgeProps) {
  const colorClass =
    type === "status"
      ? statusColors[value as TicketStatus]
      : priorityColors[value as TicketPriority];

  const label =
    type === "status"
      ? statusLabels[value as TicketStatus]
      : priorityLabels[value as TicketPriority];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}
    >
      {label}
    </span>
  );
}