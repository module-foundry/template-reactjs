import { maxValue, minValue, number, object, pipe, safeParse } from "valibot";

import { type SafeArea } from "../runtime/platform-contract";

const MAX_INSET_PX = 2_048;
const MAX_VIEWPORT_HEIGHT_PX = 20_000;

const pixels = pipe(number(), minValue(0), maxValue(MAX_INSET_PX));
const safeAreaSchema = object({
  top: pixels,
  right: pixels,
  bottom: pixels,
  left: pixels,
});
const viewportHeightSchema = pipe(
  number(),
  minValue(1),
  maxValue(MAX_VIEWPORT_HEIGHT_PX),
);

export const parseSafeArea = (value: unknown): SafeArea | undefined => {
  const parsed = safeParse(safeAreaSchema, value);
  return parsed.success ? parsed.output : undefined;
};

export const parseViewportHeight = (value: unknown): number | undefined => {
  const parsed = safeParse(viewportHeightSchema, value);
  return parsed.success ? parsed.output : undefined;
};
