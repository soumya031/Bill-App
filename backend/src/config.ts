import 'dotenv/config';

const developmentJwtSecret = 'dev-secret-change-me';
const minimumProductionJwtSecretLength = 32;

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const jwtSecret = env.JWT_SECRET ?? developmentJwtSecret;

  if (
    nodeEnv === 'production' &&
    (jwtSecret === developmentJwtSecret ||
      jwtSecret.length < minimumProductionJwtSecretLength)
  ) {
    throw new Error(
      `JWT_SECRET must be at least ${minimumProductionJwtSecretLength} characters in production`,
    );
  }

  return {
    port: Number(env.PORT ?? 4000),
    jwtSecret,
    nodeEnv,
  };
}

export const config = loadConfig();
