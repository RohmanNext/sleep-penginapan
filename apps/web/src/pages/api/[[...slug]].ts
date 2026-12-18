import type { NextApiRequest, NextApiResponse } from 'next';
import App from '../../../../api/src/app';

export const config = {
  api: {
    bodyParser: false,
    externalResolver: true,
  },
};

const globalForApi = globalThis as unknown as {
  __expressApp?: ReturnType<App['getApp']>;
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!globalForApi.__expressApp) {
    globalForApi.__expressApp = new App().getApp();
  }
  return globalForApi.__expressApp(req as any, res as any);
}
