import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import path from "path";

const nextConfig: NextConfig = {
  output: "standalone",
  // Otherwise `next dev` writes its own AGENTS.md; the project keeps one at the root.
  agentRules: false,
  experimental: { agentUpgrade: false },
  sassOptions: {
    includePaths: [path.join(process.cwd(), "src/styles")]
  }
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
