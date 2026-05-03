import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import authPlugin from './plugins/auth';
import authRoutes from './routes/auth';
import usersRoutes from './routes/users';
import expensesRoutes from './routes/expenses';
import incomeRoutes from './routes/income';
import categoriesRoutes from './routes/categories';
import budgetsRoutes from './routes/budgets';
import analyticsRoutes from './routes/analytics';
import backupRoutes from './routes/backup';
import { env } from './config/env';

export async function buildApp() {
  const fastify = Fastify({
    logger: env.NODE_ENV !== 'test',
  });

  // CORS
  await fastify.register(cors, {
    origin: env.APP_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  // Rate limit
  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  // Swagger docs
  await fastify.register(swagger, {
    openapi: {
      info: { title: 'Budgetly API', version: '1.0.0', description: 'Personal expense tracker API' },
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
      },
    },
  });

  await fastify.register(swaggerUI, { routePrefix: '/docs' });

  // Auth plugin (JWT + cookies)
  await fastify.register(authPlugin);

  // Routes
  await fastify.register(authRoutes, { prefix: '/api/v1/auth' });
  await fastify.register(usersRoutes, { prefix: '/api/v1/users' });
  await fastify.register(expensesRoutes, { prefix: '/api/v1/expenses' });
  await fastify.register(incomeRoutes, { prefix: '/api/v1/income' });
  await fastify.register(categoriesRoutes, { prefix: '/api/v1/categories' });
  await fastify.register(budgetsRoutes, { prefix: '/api/v1/budgets' });
  await fastify.register(analyticsRoutes, { prefix: '/api/v1/analytics' });
  await fastify.register(backupRoutes, { prefix: '/api/v1/backup' });

  // Health check
  fastify.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  return fastify;
}
