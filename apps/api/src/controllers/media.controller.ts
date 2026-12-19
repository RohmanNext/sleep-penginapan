import { Request, Response } from 'express';
import { MediaService } from '../services/media.service';
import { HttpReply } from '../utils/http-reply';

export class MediaController {
  private readonly mediaService: MediaService;

  constructor(mediaService: MediaService) {
    this.mediaService = mediaService;
  }

  public async proxyImage(req: Request, res: Response): Promise<Response> {
    try {
      const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
      const result = await this.mediaService.fetchImage(rawUrl);

      res.setHeader('Content-Type', result.contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
      res.setHeader('Content-Disposition', 'inline');
      return res.status(200).send(result.buffer);
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }
}
