import "@/shared/styles/global.scss";

import { bootstrap } from "./entrypoint/bootstrap";

const mount = document.getElementById("root");
if (mount) void bootstrap(window, mount);
