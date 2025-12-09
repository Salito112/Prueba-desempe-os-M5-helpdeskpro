"use client";

import React from "react";
import { ITicket } from "@/types";
import Card from "../ui/Card";

interface TicketListProps {
  tickets: ITicket[];
  onViewTicket: (id: string) => void;
  emptyMessage?: string;
}

export default function TicketList({
  tickets,
  onViewTicket,
  emptyMessage = "No hay tickets para mostrar",
}: TicketListProps) {
  if (tickets.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {tickets.map((ticket) => (
        <Card key={ticket._id} ticket={ticket} onView={onViewTicket} />
      ))}
    </div>
  );
}