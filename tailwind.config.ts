import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f2f7ff",
          500: "#3d6bff",
          600: "#2a52e0",
          700: "#1f3fb3",
        },
      },
    },
  },
  plugins: [],
};
export default config;
