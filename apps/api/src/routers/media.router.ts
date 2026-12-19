import { Router } from 'express';
import { MediaController } from '../controllers/media.controller';

export class MediaRouter {
  private readonly router: Router;
  private readonly mediaController: MediaController;

  constructor(mediaController: MediaController) {
    this.mediaController = mediaController;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get('/proxy', (req, res) =>
      this.mediaController.proxyImage(req, res),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
