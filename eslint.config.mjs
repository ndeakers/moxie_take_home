import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          args: "all",
          vars: "all", // Warn on unused variables
          varsIgnorePattern: "^_", // Ignore vars starting with _
          argsIgnorePattern: "^_", // Ignore args starting with _
        },
      ],
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
);
