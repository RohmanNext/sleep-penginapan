import { Router } from 'express';
import { ReportController } from '../controllers/report.controller';

export class ReportRouter {
  private readonly router: Router;
  private readonly reportController: ReportController;

  constructor(reportController: ReportController) {
    this.reportController = reportController;
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post('/send-report', (req, res) =>
      this.reportController.sendReport(req, res),
    );
  }

  public getRouter(): Router {
    return this.router;
  }
}
