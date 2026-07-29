export class AppError extends Error {
  public status?: number;
  public friendlyMessage: string;

  constructor(message: string, friendlyMessage: string, status?: number) {
    super(message);
    this.friendlyMessage = friendlyMessage;
    this.status = status;
    this.name = 'AppError';
  }
}

export class ErrorHandler {
  static handle(error: any): string {
    // If it's already our friendly AppError, just return its message
    if (error instanceof AppError) {
      return error.friendlyMessage;
    }

    if (typeof error === 'string') {
      return error; // fallback
    }

    // Handle Network / Connection Errors
    if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
      return 'The connection to the server was lost. Please check your internet connection.';
    }

    if (error.name === 'AbortError') {
      return 'The request was cancelled.';
    }

    // Generic fallback
    return 'An unexpected error occurred. Please try again later.';
  }

  static getFriendlyMessage(status: number): string {
    switch (status) {
      case 400: return 'The request was invalid. Please check your input and try again.';
      case 401: return 'Your session has expired or you are unauthorized. Please log in again.';
      case 403: return 'You do not have permission to access this resource.';
      case 404: return 'The requested resource could not be found.';
      case 409: return 'There is a conflict with the current state. (e.g. Item already exists)';
      case 413: return 'The file you are trying to upload is too large.';
      case 422: return 'The request was well-formed but was unable to be followed due to semantic errors.';
      case 429: return 'You have made too many requests. Please slow down and try again in a moment.';
      case 500: return 'The server encountered an internal error. Our team has been notified.';
      case 502: return 'The AI provider or backend server is temporarily unreachable.';
      case 503: return 'The service is currently unavailable for maintenance.';
      case 504: return 'The request timed out. Please try again.';
      default: return `An unexpected server error occurred (${status}).`;
    }
  }
}
