import { plainToInstance } from 'class-transformer';
import { IsIn, IsNotEmpty, IsString, validateSync } from 'class-validator';

/**
 * Validação 12-factor (RNF06): a aplicação não sobe sem as variáveis essenciais
 * de Supabase configuradas. Segredos vivem apenas no backend (RNF01).
 */
class EnvironmentVariables {
  @IsString()
  @IsNotEmpty()
  SUPABASE_URL: string;

  @IsString()
  @IsNotEmpty()
  SUPABASE_ANON_KEY: string;

  @IsString()
  @IsNotEmpty()
  SUPABASE_SERVICE_ROLE_KEY: string;

  @IsString()
  @IsNotEmpty()
  SUPABASE_JWT_SECRET: string;

  @IsIn(['development', 'test', 'production'])
  NODE_ENV: string = 'development';
}

export function validateEnv(config: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, {
    skipMissingProperties: false,
  });
  if (errors.length > 0) {
    const details = errors
      .map((e) => Object.values(e.constraints ?? {}).join(', '))
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return validated;
}
