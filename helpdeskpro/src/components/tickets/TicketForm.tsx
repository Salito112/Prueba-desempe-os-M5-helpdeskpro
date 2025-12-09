"use client";

import React, { useState } from "react";
import { CreateTicketDTO, TicketPriority } from "@/types";
import Button from "../ui/Button";

interface TicketFormProps {
  onSubmit: (data: CreateTicketDTO) => Promise<void>;
  onCancel?: () => void;
}

export default function TicketForm({ onSubmit, onCancel }: TicketFormProps) {
  const [formData, setFormData] = useState<CreateTicketDTO>({
    title: "",
    description: "",
    priority: "medium",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.title.trim().length < 5) {
      setError("El título debe tener al menos 5 caracteres");
      return;
    }

    if (formData.description.trim().length < 10) {
      setError("La descripción debe tener al menos 10 caracteres");
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
      setFormData({ title: "", description: "", priority: "medium" });
    } catch (err: any) {
      setError(err.message || "Error al crear el ticket");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Título *
        </label>
        <input
          type="text"
          id="title"
          value={formData.title}
          onChange={(e) =>
            setFormData({ ...formData, title: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          minLength={5}
          maxLength={200}
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Descripción *
        </label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          rows={5}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          minLength={10}
          maxLength={2000}
        />
      </div>

      <div>
        <label
          htmlFor="priority"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Prioridad
        </label>
        <select
          id="priority"
          value={formData.priority}
          onChange={(e) =>
            setFormData({
              ...formData,
              priority: e.target.value as TicketPriority,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="low">Baja</option>
          <option value="medium">Media</option>
          <option value="high">Alta</option>
        </select>
      </div>

      <div className="flex gap-3 justify-end">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? "Creando..." : "Crear Ticket"}
        </Button>
      </div>
    </form>
  );
}