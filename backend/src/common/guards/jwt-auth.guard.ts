import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import * as jwt from 'jsonwebtoken';
import { AuthenticatedUser } from '../types/authenticated-user';

/**
 * Valida o JWT emitido pelo Supabase Auth (GoTrue), assinado em HS256 com o
 * JWT secret do projeto. Em sucesso, injeta o AuthenticatedUser em request.user.
 *
 * Erros sempre 401 com mensagem genérica ("Missing or invalid token") — nunca
 * loga o token (segurança).
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    if (!token) {
      throw new UnauthorizedException('Missing or invalid token');
    }

    const secret = this.config.get<string>('supabase.jwtSecret', {
      infer: true,
    });
    if (!secret) {
      throw new UnauthorizedException('Missing or invalid token');
    }

    try {
      const payload = jwt.verify(token, secret, {
        algorithms: ['HS256'],
      }) as jwt.JwtPayload;

      if (!payload.sub) {
        throw new UnauthorizedException('Missing or invalid token');
      }

      const user: AuthenticatedUser = {
        id: payload.sub,
        email: typeof payload.email === 'string' ? payload.email : undefined,
        role: typeof payload.role === 'string' ? payload.role : undefined,
      };
      (request as Request & { user: AuthenticatedUser }).user = user;
      return true;
    } catch (err) {
      if (err instanceof UnauthorizedException) {
        throw err;
      }
      this.logger.debug(`JWT verification failed: ${(err as Error).name}`);
      throw new UnauthorizedException('Missing or invalid token');
    }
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
