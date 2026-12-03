import { basename, relative } from "node:path";
import type { Args, Ctx } from "nosedive-core";
import { i01a1335485c67c95b7efdf2f0e03cfd6 as findBridge } from "nosedive-core";
import { i01a138b2b8ee703cab227b010f588b6a as locateKbDoc } from "nosedive-core";
import { i01a141f869c07c4da8288927a559c8ae as mintKbDoc } from "nosedive-core";
import { i01a13354845c7253a55b60bba87285d8 as findKbDoc } from "nosedive-core";
import { i01a1335483aa776cb84df698b04adc06 as writeKbDoc } from "nosedive-core";
import { i01a13354894273b1be253424511ba82c as commitFiles } from "nosedive-core";

export async function ice7a78aefb9e5940ae1fa3d01c609467(args: Args, ctx: Ctx): Promise<void> {
	const hero = findBridge(ctx.cwd);
	if (!hero?.workspace) throw new Error("make works in a hero repo, and this is not one");
	const id = String(args.idea);
	const idea = locateKbDoc(hero, id);
	if (idea?.fm.kind !== "idea") throw new Error(`${id} is no idea in the hero or its workspace`);
	// An idea in the hero is linked by its path; one in a checked-out repo, by that repo's name.
	const link = idea.repoDir === hero.dir ? relative(hero.dir, idea.path).replace(/\\/g, "/") : `${basename(idea.repoDir)}:${id}`;
	const minted = mintKbDoc(hero.kbDir, { kind: "cape", gist: String(idea.fm.gist) });
	const made = findKbDoc(hero.kbDir, minted.id)!;
	made.yaml.set("links", [{ [link]: { rel: "from.idea" } }]);
	writeKbDoc(made.path, made.yaml, made.body);
	commitFiles(hero.dir, [made.path], `make(${minted.name}): made from idea ${String(idea.fm.name)}`, ctx.capes[0]!.version);
	ctx.out(relative(ctx.cwd, made.path).replace(/\\/g, "/"));
}
