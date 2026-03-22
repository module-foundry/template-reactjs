import { type FC } from "react";
import { Outlet } from "@tanstack/react-router";

import { Footer, Header } from "@/widgets/navigation";

import { type RootLayoutProps } from "./root-layout.schema";

const RootLayout: FC<RootLayoutProps> = ({}) => {
  return (
    <div className={"root-layout"}>
      <Header />

      <div className={"root-layout__main"}>
        <Outlet />
      </div>

      <Footer />
    </div>
  );
};

export default RootLayout;
