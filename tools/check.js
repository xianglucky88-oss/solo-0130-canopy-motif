import { scenarios } from './scenarios.js';

const selected = process.argv[2];
if (selected && !Object.hasOwn(scenarios, selected)) throw new Error(`未知流程 ${selected}`);
for (const [name, exercise] of Object.entries(scenarios)) {
  if (selected && name !== selected) continue;
  await exercise();
  console.log(`通过 ${name}`);
}
