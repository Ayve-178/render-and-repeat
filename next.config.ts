import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Opt-in React Compiler. In "annotation" mode only components/hooks marked
  // with the "use memo" directive are compiled — so the existing labs keep their
  // deliberately-unoptimized behavior, and the React Compiler lab can show the
  // compiler optimizing the same naive code on demand.
  reactCompiler: {
    compilationMode: "annotation",
  },
};

export default nextConfig;
