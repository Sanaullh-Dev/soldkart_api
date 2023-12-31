import { Request, Response } from 'express';

function errorMiddleware(error: any, _req: Request, res: Response) {
  const code: number = error?.code || 500;
  const error_code: string = error.error_code || 'E-10070';

  res.status(code).json({ status: 'error', error_code: error_code });
}

export default errorMiddleware;
