import z from "zod";

export const queryInteger = (defaultValue: number, maxValue?: number) =>
  z.preprocess(
    (value) => {
      if (value === undefined) return defaultValue;

      if (typeof value === "string" && value.trim() !== "") {
        return Number(value);
      }

      return value;
    },
    z
      .number()
      .int()
      .min(1)
      .max(maxValue ?? Number.MAX_SAFE_INTEGER),
  );
