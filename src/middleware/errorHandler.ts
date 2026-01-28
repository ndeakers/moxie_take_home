import { Request, Response, NextFunction } from "express";
import { ConflictError, NotFoundError, ValidationError } from "../utils/errors";

export const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (error instanceof ConflictError) {
    return res.status(409).json({
      error: "Conflict",
      message: error.message,
    });
  }

  if (error instanceof NotFoundError) {
    return res.status(404).json({
      error: "Not Found",
      message: error.message,
    });
  }

  if (error instanceof ValidationError) {
    return res.status(400).json({
      error: "Validation Error",
      message: error.message,
    });
  }
  // all other errors
  res.status(500).json({
    error: "Internal server error",
    message: "An unexpected error occurred",
  });
};
