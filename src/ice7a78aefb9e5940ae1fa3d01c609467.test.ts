// make <idea>
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import type { Ctx } from "nosedive-core";
import { i01a1335480c776ba8945020d0af333eb as mintUuid } from "nosedive-core";
import { ice7a78aefb9e5940ae1fa3d01c609467 as make } from "./ice7a78aefb9e5940ae1fa3d01c609467.ts";

const root = mkdtempSync(join(tmpdir(), "nosedive-example-cape-"));
after(() => rmSync(root, { recursive: true, force: true }));

function git(cwd: string, ...args: string[]): string {
	const result = spawnSync("git", args, { cwd, encoding: "utf8" });
	if (result.status !== 0) throw new Error(result.stderr);
	return result.stdout.trim();
}

/** A hero repo whose kb holds `doc`, with a checked-out repo, `data`, whose kb holds `other`. */
function hero(doc: string, other: string): { dir: string; out: string[]; ctx: Ctx } {
	const dir = mkdtempSync(join(root, "hero-"));
	git(dir, "init", "-q", "-b", "main");
	git(dir, "config", "user.name", "Cape Test");
	git(dir, "config", "user.email", "cape@example.com");
	const heroId = mintUuid();
	mkdirSync(join(dir, ".nosedive"));
	mkdirSync(join(dir, "kb"));
	mkdirSync(join(dir, "workspace", "data", "kb"), { recursive: true });
	writeFileSync(join(dir, ".nosedive", "config.yaml"), `id: ${heroId}\nworkspace: ./workspace\nroots:\n  - kb/${heroId}.md\n`);
	writeFileSync(join(dir, "kb", `${heroId}.md`), `---\nkind: root\nid: ${heroId}\nname: hero\n---\n`);
	writeFileSync(join(dir, "workspace", ".gitignore"), "*\n");
	for (const [kb, text] of [[join(dir, "kb"), doc], [join(dir, "workspace", "data", "kb"), other]] as const) {
		writeFileSync(join(kb, `${/^id: (\S+)$/m.exec(text)![1]}.md`), text);
	}
	// A repo of data is found where git tracks its docs, so data is a git repo of its own.
	const data = join(dir, "workspace", "data");
	git(data, "init", "-q", "-b", "main");
	git(data, "add", "-A");
	git(dir, "add", "-A");
	git(dir, "commit", "-q", "-m", "hero");
	const out: string[] = [];
	return { dir, out, ctx: { cwd: dir, out: (text) => void out.push(text), err: () => {}, stdin: async () => "", capes: [{ version: "0.0.0-test" }] as never } };
}

const doc = (kind: string, id: string, gist: string) => `---\nkind: ${kind}\nid: ${id}\nname: n-${id.slice(-6)}\ngist: "${gist}"\n---\n`;

test("mints a cape doc in the hero from an idea, here or in a checked-out repo, linking the idea", async () => {
	const [here, there] = [mintUuid(), mintUuid()];
	const s = hero(doc("idea", here, "Keep it small"), doc("idea", there, "Keep it far"));
	await make({ idea: there }, s.ctx);
	const made = readFileSync(join(s.dir, s.out[0]!), "utf8");
	assert.match(made, /^---\nkind: cape\n[^]*gist: "Keep it far"\n/);
	assert.match(made, new RegExp(`links:\\n {2}- data:${there}:\\n {6}rel: from\\.idea\\n`));
	assert.match(git(s.dir, "log", "-1", "--format=%s"), /^make\(keep-it-far-\w{6}\): made from idea n-\w{6}$/);
	await make({ idea: here }, s.ctx);
	assert.match(readFileSync(join(s.dir, s.out[1]!), "utf8"), new RegExp(`- kb/${here}\\.md:\\n {6}rel: from\\.idea\\n`));
});

test("refuses a doc that is no idea", async () => {
	const memo = mintUuid();
	const s = hero(doc("memo", memo, "Not an idea"), doc("memo", mintUuid(), "Nor this"));
	await assert.rejects(make({ idea: memo }, s.ctx), /is no idea in the hero or its workspace/);
});
