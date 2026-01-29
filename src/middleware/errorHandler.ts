import { Request, Response, NextFunction } from "express";
import { ConflictError, NotFoundError, ValidationError } from "../utils/errors";
import { Prisma } from "../generated/prisma/client";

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

  // Handle Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2003") {
      // Foreign key constraint violation
      return res.status(404).json({
        error: "Not Found",
        message: "Referenced resource does not exist",
      });
    }
    if (error.code === "P2002") {
      // Unique constraint violation
      return res.status(409).json({
        error: "Conflict",
        message: "A record with this value already exists",
      });
    }
    if (error.code === "P2025") {
      // Record not found (used in update/delete operations)
      return res.status(404).json({
        error: "Not Found",
        message: "Record not found",
      });
    }
    // Other Prisma known errors
    return res.status(400).json({
      error: "Database Error",
      message: "A database error occurred",
    });
  }

  if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    return res.status(500).json({
      error: "Database Error",
      message: "An unexpected database error occurred",
    });
  }

  // all other errors
  res.status(500).json({
    error: "Internal server error",
    message: "An unexpected error occurred",
  });
};
