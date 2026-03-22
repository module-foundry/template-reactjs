import { createElement, memo, type ComponentType } from "react";
import { parse, type BaseIssue, type BaseSchema, type InferOutput } from "valibot";

type Options<
  S extends BaseSchema<unknown, unknown, BaseIssue<unknown>>,
  P = InferOutput<S>,
> = {
  schema: S;
  compare?: (prevProps: Readonly<P>, nextProps: Readonly<P>) => boolean;
};

export const component = <S extends BaseSchema<unknown, unknown, BaseIssue<unknown>>>(
  Component: ComponentType<InferOutput<S>>,
  { schema, compare }: Options<S>,
): ComponentType<InferOutput<S>> => {
  const render = (C: ComponentType<InferOutput<S>>, props: InferOutput<S>) =>
    (
      createElement as (
        type: ComponentType<InferOutput<S>>,
        props: InferOutput<S>,
      ) => ReturnType<typeof createElement>
    )(C, props);

  const Wrapped = (props: InferOutput<S>) => {
    const parsed = parse(schema, props);
    return render(Component, parsed);
  };

  Wrapped.displayName = Component.displayName || Component.name;

  return compare ? memo(Wrapped, compare) : Wrapped;
};
