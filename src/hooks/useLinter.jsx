import { useState, useEffect } from "react";
import { Linter } from "eslint-linter-browserify";

const linter = new Linter();

const LINTER_RULES = {
  "no-debugger": "error",
  "no-dupe-args": "error",
  "no-dupe-keys": "error",
  "no-unreachable": "error",
  "use-isnan": "error",
  "valid-typeof": "error",
  "no-unused-vars": ["warn", { "vars": "all", "args": "after-used" }],
  "no-undef": "error",
  "eqeqeq": ["warn", "always"],
  "no-eval": "error",
  "no-implied-eval": "error",
  "no-var": "warn",
  "prefer-const": "warn",
};

export const useLinter = (code, language) => {
  const [diagnostics, setDiagnostics] = useState([]);

  useEffect(() => {
    // Only run linting if the language is JavaScript
    if (language !== "javascript") {
      setDiagnostics([]);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      try {
        const messages = linter.verify(code, {
          languageOptions: {
            ecmaVersion: 2021,
            sourceType: "module",
            parserOptions: {
              ecmaFeatures: { jsx: true }
            },
            globals: {
              window: "readonly",
              document: "readonly",
              console: "readonly",
              setTimeout: "readonly",
              clearTimeout: "readonly"
            }
          },
          rules: LINTER_RULES
        });

        const formattedDiagnostics = messages.map((msg) => {
          let category = "Standard Violation";
          
          if (msg.ruleId === "no-unused-vars") {
            category = "Unused Variable";
          } else if (["no-eval", "no-implied-eval"].includes(msg.ruleId)) {
            category = "Security Warning";
          } else if (msg.fatal || ["no-unreachable", "no-dupe-keys"].includes(msg.ruleId)) {
            category = "Syntax/Runtime Error";
          }

          return {
            line: msg.line,
            column: msg.column,
            message: msg.message,
            severity: msg.severity === 2 ? "error" : "warning",
            ruleId: msg.ruleId,
            category: category
          };
        });

        setDiagnostics(formattedDiagnostics);
      } catch (err) {
        console.error("Linter crashed:", err);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [code, language]);

  return diagnostics;
};