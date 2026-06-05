import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RequestWithUser } from '../types/authenticated-user';

const SECRET = 'test-jwt-secret';

function contextWithAuth(header?: string): ExecutionContext {
  const request = {
    headers: header ? { authorization: header } : {},
  } as unknown as RequestWithUser;
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  beforeEach(() => {
    const config = {
      get: jest.fn(() => SECRET),
    } as unknown as ConfigService;
    guard = new JwtAuthGuard(config);
  });

  describe('canActivate', () => {
    it('deve autorizar e injetar o usuário quando o token é válido', () => {
      const token = jwt.sign({ sub: 'user-1', email: 'a@b.com' }, SECRET, {
        algorithm: 'HS256',
      });
      const ctx = contextWithAuth(`Bearer ${token}`);

      expect(guard.canActivate(ctx)).toBe(true);
      const req = ctx.switchToHttp().getRequest<RequestWithUser>();
      expect(req.user).toEqual(
        expect.objectContaining({ id: 'user-1', email: 'a@b.com' }),
      );
    });

    it('deve lançar 401 quando o header está ausente', () => {
      expect(() => guard.canActivate(contextWithAuth())).toThrow(
        UnauthorizedException,
      );
    });

    it('deve lançar 401 quando o esquema não é Bearer', () => {
      expect(() => guard.canActivate(contextWithAuth('Basic abc'))).toThrow(
        UnauthorizedException,
      );
    });

    it('deve lançar 401 quando o token é assinado com outro segredo', () => {
      const token = jwt.sign({ sub: 'user-1' }, 'wrong-secret', {
        algorithm: 'HS256',
      });
      expect(() =>
        guard.canActivate(contextWithAuth(`Bearer ${token}`)),
      ).toThrow(UnauthorizedException);
    });

    it('deve lançar 401 quando o token está expirado', () => {
      const token = jwt.sign({ sub: 'user-1' }, SECRET, {
        algorithm: 'HS256',
        expiresIn: -10,
      });
      expect(() =>
        guard.canActivate(contextWithAuth(`Bearer ${token}`)),
      ).toThrow(UnauthorizedException);
    });
  });
});
