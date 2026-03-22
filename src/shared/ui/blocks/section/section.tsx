import "./section.scss";

import { type FC } from "react";
import cn from "clsx";

import { component } from "@/shared/lib";

import { sectionPropsSchema, type SectionProps } from "./section.schema";

const Section: FC<SectionProps> = ({
  tag: Tag = "section",
  className,
  pageKey,
  wrapperClassName,
  children,
}) => {
  return (
    <Tag className={cn("section", className)} data-page={pageKey}>
      <div className={cn("section__wrapper", wrapperClassName)}>{children}</div>
    </Tag>
  );
};

export default component(Section, { schema: sectionPropsSchema });
