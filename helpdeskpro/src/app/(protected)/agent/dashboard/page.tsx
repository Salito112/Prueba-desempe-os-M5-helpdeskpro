"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ITicket, TicketStatus, TicketPriority } from "@/types";
import { getTickets, updateTicket } from "@/services/ticketService";
import Button from "@/components/ui/Button";
import TicketList from "@/components/tickets/TicketList";
import TicketDetail from "@/components/tickets/TicketDetail";
import CommentSection from "@/components/comments/CommentSection";

export default function AgentDashboard() {
  const { user, logout } = useAuth();
  const [tickets, setTickets] = useState<ITicket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<ITicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<ITicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "all">("all");

  useEffect(() => {
    loadTickets();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [tickets, statusFilter, priorityFilter]);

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

  const applyFilters = () => {
    let filtered = [...tickets];

    if (statusFilter !== "all") {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }

    if (priorityFilter !== "all") {
      filtered = filtered.filter((t) => t.priority === priorityFilter);
    }

    setFilteredTickets(filtered);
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

  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    inProgress: tickets.filter((t) => t.status === "in_progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    closed: tickets.filter((t) => t.status === "closed").length,
    high: tickets.filter((t) => t.priority === "high").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-xl font-bold text-gray-900">HelpDeskPro</h1>
              <p className="text-sm text-gray-600">Panel de Agente</p>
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
              ← Volver a todos los tickets
            </Button>
            <TicketDetail
              ticket={selectedTicket}
              onUpdate={handleUpdateTicket}
            />
            <CommentSection ticketId={selectedTicket._id} />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="bg-blue-50 rounded-lg shadow p-4">
                <p className="text-sm text-blue-600">Abiertos</p>
                <p className="text-2xl font-bold text-blue-900">{stats.open}</p>
              </div>
              <div className="bg-yellow-50 rounded-lg shadow p-4">
                <p className="text-sm text-yellow-600">En Progreso</p>
                <p className="text-2xl font-bold text-yellow-900">{stats.inProgress}</p>
              </div>
              <div className="bg-green-50 rounded-lg shadow p-4">
                <p className="text-sm text-green-600">Resueltos</p>
                <p className="text-2xl font-bold text-green-900">{stats.resolved}</p>
              </div>
              <div className="bg-gray-50 rounded-lg shadow p-4">
                <p className="text-sm text-gray-600">Cerrados</p>
                <p className="text-2xl font-bold text-gray-900">{stats.closed}</p>
              </div>
              <div className="bg-red-50 rounded-lg shadow p-4">
                <p className="text-sm text-red-600">Alta Prioridad</p>
                <p className="text-2xl font-bold text-red-900">{stats.high}</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4">Filtros</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as TicketStatus | "all")
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Todos</option>
                    <option value="open">Abierto</option>
                    <option value="in_progress">En Progreso</option>
                    <option value="resolved">Resuelto</option>
                    <option value="closed">Cerrado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prioridad
                  </label>
                  <select
                    value={priorityFilter}
                    onChange={(e) =>
                      setPriorityFilter(e.target.value as TicketPriority | "all")
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Todas</option>
                    <option value="high">Alta</option>
                    <option value="medium">Media</option>
                    <option value="low">Baja</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Todos los Tickets ({filteredTickets.length})
              </h2>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Cargando tickets...</p>
              </div>
            ) : (
              <TicketList
                tickets={filteredTickets}
                onViewTicket={handleViewTicket}
                emptyMessage="No hay tickets con los filtros aplicados"
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}