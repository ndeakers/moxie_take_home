import { ValidationError } from "./errors";

export function validatePriceAndDuration(
  price?: unknown,
  duration?: unknown,
): {
  price?: number;
  duration?: number;
} {
  let priceNum: number | undefined;
  if (price !== undefined) {
    priceNum = Number(price);
    if (Number.isNaN(priceNum) || !Number.isInteger(priceNum) || priceNum < 0) {
      throw new ValidationError(
        "price must be a non-negative integer (cents).",
      );
    }
  }

  let durationNum: number | undefined;
  if (duration !== undefined) {
    durationNum = Number(duration);
    if (
      Number.isNaN(durationNum) ||
      !Number.isInteger(durationNum) ||
      durationNum < 0
    ) {
      throw new ValidationError(
        "duration must be a non-negative integer (minutes).",
      );
    }
  }

  return { price: priceNum, duration: durationNum };
}
