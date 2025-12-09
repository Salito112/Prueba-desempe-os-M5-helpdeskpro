import mongoose, { Schema, Model } from "mongoose";
import { IComment } from "@/types";

const CommentSchema = new Schema<IComment>(
  {
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: [true, "El mensaje es requerido"],
      trim: true,
      minlength: [1, "El mensaje debe tener al menos 1 caracter"],
      maxlength: [1000, "El mensaje no puede exceder 1000 caracteres"],
    },
  },
  {
    timestamps: true,
  }
);

CommentSchema.index({ ticketId: 1 });
CommentSchema.index({ createdAt: -1 });

const Comment: Model<IComment> =
  mongoose.models.Comment ||
  mongoose.model<IComment>("Comment", CommentSchema);

export default Comment;