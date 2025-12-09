"use client";

import React, { useState, useEffect } from "react";
import { IComment, IUser, CreateCommentDTO } from "@/types";
import {
  getCommentsByTicket,
  createComment,
} from "@/services/commentService";
import Button from "../ui/Button";
import { useAuth } from "@/contexts/AuthContext";

interface CommentSectionProps {
  ticketId: string;
}

export default function CommentSection({ ticketId }: CommentSectionProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<IComment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadComments();
  }, [ticketId]);

  const loadComments = async () => {
    setLoading(true);
    try {
      const data = await getCommentsByTicket(ticketId);
      setComments(data);
    } catch (error) {
      console.error("Error cargando comentarios:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim().length === 0) return;

    setSubmitting(true);
    try {
      const commentData: CreateCommentDTO = {
        ticketId,
        message: newComment.trim(),
      };
      const created = await createComment(commentData);
      setComments([...comments, created]);
      setNewComment("");
    } catch (error) {
      console.error("Error creando comentario:", error);
      alert("Error al crear el comentario");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-4">Comentarios</h3>

      {loading ? (
        <p className="text-gray-500">Cargando comentarios...</p>
      ) : (
        <>
          <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
            {comments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                No hay comentarios aún
              </p>
            ) : (
              comments.map((comment) => {
                const author = comment.author as IUser;
                return (
                  <div
                    key={comment._id}
                    className="border-l-4 border-blue-500 bg-gray-50 p-4 rounded"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium text-gray-900">
                        {author?.name || "Usuario"}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(comment.createdAt).toLocaleString("es-ES")}
                      </span>
                    </div>
                    <p className="text-gray-700">{comment.message}</p>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Escribe tu comentario..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={1000}
              />
            </div>
            <Button type="submit" disabled={submitting || !newComment.trim()}>
              {submitting ? "Enviando..." : "Agregar Comentario"}
            </Button>
          </form>
        </>
      )}
    </div>
  );
}