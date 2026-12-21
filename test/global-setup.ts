// Builds the site once if dist/ is missing, so tests that read built pages work on a clean checkout.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

export default function setup() {
	if (!existsSync("dist/index.html")) execSync("pnpm build", { stdio: "inherit" });
}
