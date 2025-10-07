import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";

export default [
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    ignores: ["**/dist/**", "**/node_modules/**"],
  },

  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ["backend/**/*.ts"],
    rules: {
      "@typescript-eslint/interface-name-prefix": "off",
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
    },
  },
  {
    files: ["frontend/**/*.{js,jsx,ts,tsx}"],
    rules: {},
  },

  eslintPluginPrettierRecommended,
];
