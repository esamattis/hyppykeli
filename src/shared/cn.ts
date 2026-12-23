import { createCn } from "cn/config";

/**
 * Join class names, skipping empty values, and let later Tailwind utilities
 * replace earlier conflicting ones.
 *
 * Tokens that src/styles/base.css adds to Tailwind's theme have to be listed
 * here. Otherwise a size such as "text-reading" is mistaken for a color.
 */
export const cn = createCn({
    extend: {
        theme: {
            text: ["heading", "reading"],
            "font-weight": ["heading"],
            spacing: ["panel"],
            radius: ["panel"],
            shadow: ["panel", "floating", "menu"],
        },
    },
});
