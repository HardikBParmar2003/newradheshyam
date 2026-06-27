import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction): void => {
  let error = { ...err };
  error.message = err.message;

  console.error(err);

  // PG constraint errors
  if (err.code === '23505' || err.code === 'P2002') {
    const message = 'Duplicate field value entered';
    error = new AppError(message, 400);
  } else if (err.name === 'PrismaClientKnownRequestError') {
    const lines = err.message.split('\n');
    let reason = lines[lines.length - 1];
    if (!reason || reason.trim() === '') {
      reason = lines[lines.length - 2] || 'Invalid data provided';
    }
    error = new AppError(`Database Error: ${reason.trim()}`, 400);
  } else if (err.name === 'PrismaClientValidationError') {
    error = new AppError('Validation Error: Please check the data format you provided.', 400);
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error'
  });
};
