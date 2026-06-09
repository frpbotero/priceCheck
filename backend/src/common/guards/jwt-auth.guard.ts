import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { SupabaseService } from '../../supabase/supabase.service';
import { AuthenticatedUser } from '../types/authenticated-user';

/**
 * Valida o JWT emitido pelo Supabase Auth chamando supabase.auth.getUser(),
 * que verifica o token diretamente no Supabase Cloud — não depende do
 * SUPABASE_JWT_SECRET local. Em sucesso, injeta AuthenticatedUser em request.user.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(private readonly supabaseService: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Missing or invalid token');
    }

    const { data, error } = await this.supabaseService
      .getAdminClient()
      .auth.getUser(token);

    if (error || !data.user) {
      this.logger.debug(`Supabase token validation failed: ${error?.message}`);
      throw new UnauthorizedException('Missing or invalid token');
    }

    const user: AuthenticatedUser = {
      id: data.user.id,
      email: data.user.email,
      role: data.user.role,
    };
    (request as Request & { user: AuthenticatedUser }).user = user;
    return true;
  }

  private extractToken(request: Request): string | null {
    const header = request.headers['authorization'];
    if (!header || typeof header !== 'string') {
      return null;
    }
    const [scheme, value] = header.split(' ');
    if (scheme?.toLowerCase() !== 'bearer' || !value) {
      return null;
    }
    return value.trim();
  }
}
