import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from './app-error';
import { ZodError } from 'zod';

export function errorHandler(error: FastifyError | Error, request: FastifyRequest, reply: FastifyReply) {
  console.error('[Error Handler]', {
    name: error.name,
    message: error.message,
    stack: error.stack,
    url: request.url,
    method: request.method,
  });

  // Erro de validação Zod
  if (error instanceof ZodError) {
    return reply.status(400).send({
      statusCode: 400,
      error: 'Validation Error',
      message: 'Dados inválidos',
      details: error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      })),
    });
  }

  // Erro customizado da aplicação
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      statusCode: error.statusCode,
      error: error.name,
      message: error.message,
    });
  }

  // Erro do Fastify
  if ('statusCode' in error && error.statusCode) {
    return reply.status(error.statusCode).send({
      statusCode: error.statusCode,
      error: error.name,
      message: error.message,
    });
  }

  // Erro genérico/não tratado
  return reply.status(500).send({
    statusCode: 500,
    error: 'Internal Server Error',
    message: 'Ocorreu um erro inesperado no servidor.',
  });
}
