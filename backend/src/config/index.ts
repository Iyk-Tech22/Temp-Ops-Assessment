import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const configSchema = z.object({
  port: z.number().int().positive().default(3000),
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  jwtSecret: z.string().min(32),
  jwtExpiresIn: z.string().default('24h'),
  corsOrigin: z.string().url().default('http://localhost:5173'),
  rateLimitWindowMs: z.number().int().positive().default(15 * 60 * 1000),
  rateLimitMaxRequests: z.number().int().positive().default(100),
});

type Config = z.infer<typeof configSchema>;

const parseConfig = (): Config => {
  try {
    return configSchema.parse({
      port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
      nodeEnv: process.env.NODE_ENV || 'development',
      jwtSecret: process.env.JWT_SECRET,
      jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
      corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      rateLimitWindowMs: process.env.RATE_LIMIT_WINDOW_MS
        ? parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10)
        : 15 * 60 * 1000,
      rateLimitMaxRequests: process.env.RATE_LIMIT_MAX_REQUESTS
        ? parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10)
        : 100,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Configuration validation failed:', error.errors);
      throw new Error('Invalid configuration');
    }
    throw error;
  }
};

export const config: Config = parseConfig();
