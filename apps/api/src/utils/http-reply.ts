import { Response } from 'express';
import { ServiceError } from './service-error';

export class HttpReply {
  public static handleError(res: Response, error: unknown): Response {
    if (error instanceof ServiceError) {
      return res.status(error.statusCode).send({
        message: error.message,
        ...(error.extra || {}),
      });
    }
    return res.status(500).send({ message: 'Internal server error.' });
  }
}
