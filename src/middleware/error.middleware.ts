import { NextFunction, Request, Response } from 'express';

function errorMiddleware(error: any, req: Request, res: Response, next: NextFunction) {
  const code: number = error?.code || 500;
  const error_code: string = error.error_code || 'E-10070';

  res.status(code).json({ status: 'error', error_code: error_code });
}

export default errorMiddleware;
