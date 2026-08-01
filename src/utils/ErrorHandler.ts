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
  static handle(error: unknown): string {
    // If it's already our friendly AppError, just return its message
    if (error instanceof AppError) {
      return error.friendlyMessage;
    }

    if (typeof error === 'string') {
      return error; // fallback
    }

    if (error instanceof Error) {
      // Handle Network / Connection Errors
      if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
        return 'Unable to connect to the server. Please try again.';
      }

      if (error.name === 'AbortError' || error.message.includes('timeout')) {
        return 'The request timed out. Please try again.';
      }
    }

    // Generic fallback
    return 'Something unexpected happened. Please try again.';
  }

  static getFriendlyMessage(status: number): string {
    switch (status) {
      case 400: return 'Please complete all required fields.';
      case 401: return 'Incorrect email or password.';
      case 403: return 'You don\'t have permission to perform this action.';
      case 404: return 'The requested resource could not be found.';
      case 409: return 'Conflict';
      case 413: return 'The file you are trying to upload is too large.';
      case 422: return 'The submitted information is invalid.';
      case 429: return 'Too many requests. Please wait a moment and try again.';
      case 500: return 'Something went wrong on our servers.';
      case 502: return 'The AI provider is temporarily unavailable.';
      case 503: return 'The service is temporarily unavailable.';
      case 504: return 'The request timed out. Please try again.';
      default: return 'Something unexpected happened. Please try again.';
    }
  }
}
