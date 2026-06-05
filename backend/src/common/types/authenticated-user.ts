export interface AuthenticatedUser {
  /** Supabase auth user id (JWT `sub`). */
  id: string;
  email?: string;
  role?: string;
}

import { Request } from 'express';

export interface RequestWithUser extends Request {
  user: AuthenticatedUser;
}
