import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [".next/**", "node_modules/**", "out/**"],
  },
  {
    rules: {
      // R3F's JSX elements (<meshStandardMaterial />, <points />) are not in
      // the DOM prop namespace; the a11y plugin has no opinion worth honouring
      // on a canvas that is already aria-hidden.
      "jsx-a11y/alt-text": "off",
    },
  },
];

export default eslintConfig;
