// Builds the site once if dist/ is missing, so tests that read built pages work on a clean checkout.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

export default function setup() {
	if (!existsSync("dist/index.html")) execSync("pnpm build", { stdio: "inherit" });
	// The design preview is a draft, which a production build leaves out. Starlight includes drafts in any
	// other mode, so it is built into its own folder (git-ignored) and never ships.
	execSync("pnpm exec astro build --mode development --outDir .preview-dist", { stdio: "inherit" });
}
