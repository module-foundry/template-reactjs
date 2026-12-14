import { type Config } from "stylelint";

const MAX_NESTING_DEPTH = 2;

export default {
  extends: ["stylelint-config-standard-scss"],
  plugins: ["stylelint-order"],
  rules: {
    "declaration-empty-line-before": null,

    "custom-property-empty-line-before": null,

    "at-rule-disallowed-list": ["import"],

    "max-nesting-depth": [
      MAX_NESTING_DEPTH,
      {
        ignore: ["blockless-at-rules", "pseudo-classes"],
        ignoreAtRules: ["supports", "container"],
      },
    ],

    "order/properties-order": [
      [
        {
          groupName: "positioning",
          emptyLineBefore: "never",
          noEmptyLineBetween: true,
          properties: ["position", "top", "right", "bottom", "left", "z-index"],
        },
        {
          groupName: "layout",
          emptyLineBefore: "always",
          noEmptyLineBetween: true,
          properties: [
            "display",
            "flex",
            "flex-direction",
            "justify-content",
            "align-items",
          ],
        },
        {
          groupName: "sizing",
          emptyLineBefore: "always",
          noEmptyLineBetween: true,
          properties: ["width", "height", "padding", "margin"],
        },
        {
          groupName: "appearance",
          emptyLineBefore: "always",
          noEmptyLineBetween: true,
          properties: ["background", "border", "border-radius", "box-shadow", "color"],
        },
      ],
      {
        unspecified: "bottomAlphabetical",
      },
    ],
  },

  overrides: [
    {
      files: ["**/*.module.scss"],
      rules: {
        "selector-class-pattern": "^[a-z][a-zA-Z0-9]*$",
      },
    },
  ],
} satisfies Config;
