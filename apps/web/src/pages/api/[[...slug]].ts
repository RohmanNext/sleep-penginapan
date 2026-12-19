import type { NextApiRequest, NextApiResponse } from 'next';
import App from '../../../../api/src/app';

export const maxDuration = 30;

export const config = {
  api: {
    bodyParser: false,
    externalResolver: true,
  },
};

type ExpressBridge = (req: NextApiRequest, res: NextApiResponse) => unknown;

const globalForApi = globalThis as unknown as {
  __expressApp?: ReturnType<App['getApp']>;
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!globalForApi.__expressApp) {
    globalForApi.__expressApp = new App().getApp();
  }
  const expressBridge = globalForApi.__expressApp as unknown as ExpressBridge;
  return expressBridge(req, res);
}
