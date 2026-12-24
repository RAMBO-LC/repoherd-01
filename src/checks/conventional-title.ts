import { z } from "zod";
import { messages as m } from "../messages.js";
import { defineCheck } from "./types.js";

const defaultTypes = ["feat", "fix", "docs", "test", "refactor", "perf", "build", "ci", "chore", "style", "revert"];
const typeName = z.string().regex(/^[^\s():!]+$/);

export const conventionalTitle = defineCheck({
  id: "conventional_title",
  title: "Conventional title",
  config: z.strictObject({
    enabled: z.boolean().default(false),
    types: z.array(typeName).min(1).default(defaultTypes),
  }),
  async run(pr, { types }) {
    const [, type, scope, body] = /^([^\s():!]+)(?:\(([^()]+)\))?!?: (.+)$/.exec(pr.title) ?? [];
    if (type && types.includes(type) && scope?.trim() !== "" && body?.trim()) {
      return { passed: true, message: m.conventionalTitleOk() };
    }

    const subject = pr.title.replace(/^[^\s:]+:\s*/, "").trim();
    return { passed: false, message: m.conventionalTitleInvalid(types[0]!, subject) };
  },
});
