import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
    baseDirectory: __dirname,
});

const eslintConfig = [
    ...compat.extends("next/core-web-vitals"),
    {
        rules: {
            // Enforce displayName for memo components
            "react/display-name": "warn",
            // Warn on unused variables except those prefixed with _
            "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
            // Enforce consistent use of curly braces
            "curly": ["error", "multi-line"],
            // Warn on console statements (removed in production anyway)
            "no-console": ["warn", { allow: ["warn", "error"] }],
        },
    },
];

export default eslintConfig;
