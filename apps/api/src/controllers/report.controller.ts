import { Request, Response } from 'express';
import { ReportService } from '../services/report.service';
import { HttpReply } from '../utils/http-reply';

export class ReportController {
  private readonly reportService: ReportService;

  constructor(reportService: ReportService) {
    this.reportService = reportService;
  }

  public async sendReport(req: Request, res: Response): Promise<Response> {
    try {
      await this.reportService.sendReport(req.body);
      return res.status(200).send({
        success: true,
        message:
          'Your report has been successfully sent to our support team and will be reviewed shortly.',
      });
    } catch (error: unknown) {
      return HttpReply.handleError(res, error);
    }
  }
}
