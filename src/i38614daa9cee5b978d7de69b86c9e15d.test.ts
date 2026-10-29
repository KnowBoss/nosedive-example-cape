// seed
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Ctx } from "nosedive-core";
import { i38614daa9cee5b978d7de69b86c9e15d as seed } from "./i38614daa9cee5b978d7de69b86c9e15d.ts";

test("says it is the cape's seed, and how core's runs", async () => {
	const out: string[] = [];
	await seed({}, { out: (text: string) => void out.push(text) } as Ctx);
	assert.match(out[0]!, /^nosedive-example-cape's seed: .* plain nosedive seed is core's$/);
});
