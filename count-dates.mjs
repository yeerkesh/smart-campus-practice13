import { readdirSync, readFileSync } from "fs";

for (const f of readdirSync(".").filter((f) => f.endsWith(".js"))) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    if (line.includes("new Date")) console.log(`${f}:${i + 1}: ${line.trim()}`);
  });
}