export interface IErrorBody {
  message?: string;
  errors?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly data: IErrorBody;

  constructor(status: number, data: IErrorBody) {
    super(data.message);
    this.status = status;
    this.data = data;
  }
}
