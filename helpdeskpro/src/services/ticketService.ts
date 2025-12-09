import api from "./api";
import {
  ITicket,
  CreateTicketDTO,
  UpdateTicketDTO,
  ApiResponse,
  TicketFilters,
} from "@/types";

export const getTickets = async (
  filters?: TicketFilters
): Promise<ITicket[]> => {
  try {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.priority) params.append("priority", filters.priority);
    if (filters?.assignedTo) params.append("assignedTo", filters.assignedTo);

    const response = await api.get<ApiResponse<ITicket[]>>(
      `/api/tickets?${params.toString()}`
    );
    return response.data.data || [];
  } catch (error: any) {
    console.error("Error obteniendo tickets:", error);
    throw new Error(
      error.response?.data?.error || "Error al obtener tickets"
    );
  }
};

export const getTicketById = async (id: string): Promise<ITicket> => {
  try {
    const response = await api.get<ApiResponse<ITicket>>(`/api/tickets/${id}`);
    if (!response.data.data) {
      throw new Error("Ticket no encontrado");
    }
    return response.data.data;
  } catch (error: any) {
    console.error("Error obteniendo ticket:", error);
    throw new Error(error.response?.data?.error || "Error al obtener ticket");
  }
};

export const createTicket = async (
  data: CreateTicketDTO
): Promise<ITicket> => {
  try {
    const response = await api.post<ApiResponse<ITicket>>("/api/tickets", data);
    if (!response.data.data) {
      throw new Error("Error al crear ticket");
    }
    return response.data.data;
  } catch (error: any) {
    console.error("Error creando ticket:", error);
    throw new Error(error.response?.data?.error || "Error al crear ticket");
  }
};

export const updateTicket = async (
  id: string,
  data: UpdateTicketDTO
): Promise<ITicket> => {
  try {
    const response = await api.patch<ApiResponse<ITicket>>(
      `/api/tickets/${id}`,
      data
    );
    if (!response.data.data) {
      throw new Error("Error al actualizar ticket");
    }
    return response.data.data;
  } catch (error: any) {
    console.error("Error actualizando ticket:", error);
    throw new Error(
      error.response?.data?.error || "Error al actualizar ticket"
    );
  }
};

export const deleteTicket = async (id: string): Promise<void> => {
  try {
    await api.delete<ApiResponse<null>>(`/api/tickets/${id}`);
  } catch (error: any) {
    console.error("Error eliminando ticket:", error);
    throw new Error(error.response?.data?.error || "Error al eliminar ticket");
  }
};