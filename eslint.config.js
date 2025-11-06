// eslint.config.js
import pluginJs from "@eslint/js";
import globals from "globals";

export default [
  {
    files: ["**/*.js", "**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
    rules: {
      ...pluginJs.configs.recommended.rules, // include recommended defaults
      semi: ["error", "always"],
      quotes: ["error", "double"],
      "no-unused-vars": ["warn"]
    },
  },
];
