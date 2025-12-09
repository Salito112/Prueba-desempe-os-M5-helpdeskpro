"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ITicket, CreateTicketDTO } from "@/types";
import { getTickets, createTicket, updateTicket } from "@/services/ticketService";
import Button from "@/components/ui/Button";
import TicketForm from "@/components/tickets/TicketForm";
import TicketList from "@/components/tickets/TicketList";
import TicketDetail from "@/components/tickets/TicketDetail";
import CommentSection from "@/components/comments/CommentSection";

export default function ClientDashboard() {
  const { user, logout } = useAuth();
  const [tickets, setTickets] = useState<ITicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<ITicket | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await getTickets();
      setTickets(data);
    } catch (error) {
      console.error("Error cargando tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (data: CreateTicketDTO) => {
    try {
      const newTicket = await createTicket(data);
      setTickets([newTicket, ...tickets]);
      setShowForm(false);
      alert("Ticket creado exitosamente");
    } catch (error: any) {
      throw error;
    }
  };

  const handleViewTicket = async (id: string) => {
    const ticket = tickets.find((t) => t._id === id);
    if (ticket) {
      setSelectedTicket(ticket);
    }
  };

  const handleUpdateTicket = async (updates: Partial<ITicket>) => {
    if (!selectedTicket) return;

    try {
      const updated = await updateTicket(selectedTicket._id, updates);
      setTickets(
        tickets.map((t) => (t._id === updated._id ? updated : t))
      );
      setSelectedTicket(updated);
      alert("Ticket actualizado exitosamente");
    } catch (error) {
      console.error("Error actualizando ticket:", error);
      alert("Error al actualizar el ticket");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-xl font-bold text-gray-900">HelpDeskPro</h1>
              <p className="text-sm text-gray-600">Panel de Cliente</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-700">
                Bienvenido, <strong>{user?.name}</strong>
              </span>
              <Button variant="secondary" size="sm" onClick={logout}>
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedTicket ? (
          <div className="space-y-6">
            <Button
              variant="secondary"
              onClick={() => setSelectedTicket(null)}
            >
              ← Volver a mis tickets
            </Button>
            <TicketDetail
              ticket={selectedTicket}
              onUpdate={handleUpdateTicket}
            />
            <CommentSection ticketId={selectedTicket._id} />
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Mis Tickets ({tickets.length})
              </h2>
              <Button onClick={() => setShowForm(!showForm)}>
                {showForm ? "Cancelar" : "+ Nuevo Ticket"}
              </Button>
            </div>

            {showForm && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-xl font-semibold mb-4">Crear Nuevo Ticket</h3>
                <TicketForm
                  onSubmit={handleCreateTicket}
                  onCancel={() => setShowForm(false)}
                />
              </div>
            )}

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Cargando tickets...</p>
              </div>
            ) : (
              <TicketList
                tickets={tickets}
                onViewTicket={handleViewTicket}
                emptyMessage="No tienes tickets creados. ¡Crea tu primer ticket!"
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}