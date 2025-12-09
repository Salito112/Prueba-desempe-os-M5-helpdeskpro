import api from "./api";
import { IComment, CreateCommentDTO, ApiResponse } from "@/types";

export const getCommentsByTicket = async (
  ticketId: string
): Promise<IComment[]> => {
  try {
    const response = await api.get<ApiResponse<IComment[]>>(
      `/api/comments?ticketId=${ticketId}`
    );
    return response.data.data || [];
  } catch (error: any) {
    console.error("Error obteniendo comentarios:", error);
    throw new Error(
      error.response?.data?.error || "Error al obtener comentarios"
    );
  }
};

export const createComment = async (
  data: CreateCommentDTO
): Promise<IComment> => {
  try {
    const response = await api.post<ApiResponse<IComment>>(
      "/api/comments",
      data
    );
    if (!response.data.data) {
      throw new Error("Error al crear comentario");
    }
    return response.data.data;
  } catch (error: any) {
    console.error("Error creando comentario:", error);
    throw new Error(
      error.response?.data?.error || "Error al crear comentario"
    );
  }
};