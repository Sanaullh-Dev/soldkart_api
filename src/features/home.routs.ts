import { Request, Response } from 'express';
import express = require('express');

var router: express.Router = express.Router();

/* GET home page. */
router.get('', (_req: Request, res: Response) => {
  res.send('Welcome to Soldkart');
});

export default router;
