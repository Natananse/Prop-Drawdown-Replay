import js from "@eslint/js";
import globals from "globals";
import babelParser from "@babel/eslint-parser";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  { ignores: ["dist/**", "coverage/**", "node_modules/**"] },
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          presets: ["@babel/preset-typescript", "@babel/preset-react"],
        },
      },
      globals: { ...globals.browser, ...globals.node },
    },
    // TypeScript checks these for both type and value declarations.
    rules: { "no-undef": "off", "no-unused-vars": "off" },
  },
  { files: ["src/ui/**/*.{ts,tsx}"], ...reactHooks.configs.flat.recommended },
];
