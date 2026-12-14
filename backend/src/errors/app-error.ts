export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  constructor(statusCode: number, message: string) {
    super(message);
    if (statusCode < 400 || statusCode > 599) {
      throw new RangeError("AppError requires an HTTP error status code");
    }
    this.statusCode = statusCode;
    this.name = "AppError";
    this.isOperational = true;
  }
}
