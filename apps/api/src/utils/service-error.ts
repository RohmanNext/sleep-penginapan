export class ServiceError extends Error {
  public readonly statusCode: number;
  public readonly extra?: Record<string, unknown>;

  constructor(
    statusCode: number,
    message: string,
    extra?: Record<string, unknown>,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.extra = extra;
    Object.setPrototypeOf(this, ServiceError.prototype);
  }
}
