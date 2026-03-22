import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { object, string, type InferOutput } from "valibot";

import { component } from "./component";

const schema = object({
  label: string(),
});

type Props = InferOutput<typeof schema>;

const Label = ({ label }: Props) =>
  createElement("span", { "data-testid": "label" }, label);

describe("component", () => {
  it("passes parsed props to wrapped component", () => {
    const Wrapped = component(Label, { schema });
    render(createElement(Wrapped, { label: "ok" }));
    expect(screen.getByTestId("label").textContent).toBe("ok");
  });

  it("throws when schema validation fails", () => {
    const Wrapped = component(Label, { schema });

    expect(() => {
      render(createElement(Wrapped, { label: 1 } as never));
    }).toThrow();
  });

  it("keeps wrapped displayName when it exists", () => {
    const ComponentWithDisplayName = ({ label }: Props) =>
      createElement("span", {}, label);
    ComponentWithDisplayName.displayName = "NamedInner";

    const Wrapped = component(ComponentWithDisplayName, { schema });

    expect(Wrapped.displayName).toBe("NamedInner");
  });

  it("uses component function name as displayName fallback", () => {
    const Unnamed = ({ label }: Props) => createElement("span", {}, label);
    const Wrapped = component(Unnamed, { schema });

    expect(Wrapped.displayName).toBe("Unnamed");
  });

  it("skips re-render when compare returns true", () => {
    let renders = 0;
    const CountRenders = (props: Props) => {
      renders += 1;
      return createElement("span", { "data-testid": "label" }, props.label);
    };

    const Wrapped = component(CountRenders, {
      schema,
      compare: () => true,
    });

    const { rerender } = render(createElement(Wrapped, { label: "a" }));

    expect(renders).toBe(1);

    rerender(createElement(Wrapped, { label: "b" }));

    expect(renders).toBe(1);
  });
});
