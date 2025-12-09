export type UserRole = "client" | "agent";

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

export type TicketPriority = "low" | "medium" | "high";

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITicket {
  _id: string;
  title: string;
  description: string;
  createdBy: string | IUser;
  assignedTo?: string | IUser;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: Date;
  updatedAt: Date;
}

export interface IComment {
  _id: string;
  ticketId: string | ITicket;
  author: string | IUser;
  message: string;
  createdAt: Date;
}

export interface AuthContextType {
  user: IUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface LoginResponse {
  user: IUser;
  token: string;
}

export interface CreateTicketDTO {
  title: string;
  description: string;
  priority: TicketPriority;
}

export interface UpdateTicketDTO {
  title?: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  assignedTo?: string;
}

export interface CreateCommentDTO {
  ticketId: string;
  message: string;
}

export interface TicketFilters {
  status?: TicketStatus;
  priority?: TicketPriority;
  assignedTo?: string;
}