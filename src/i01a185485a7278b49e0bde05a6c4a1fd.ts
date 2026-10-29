import type { ActionCall } from "nosedive-core";
import { i38614daa9cee5b978d7de69b86c9e15d } from "./i38614daa9cee5b978d7de69b86c9e15d.ts";

export async function i01a185485a7278b49e0bde05a6c4a1fd(call: ActionCall): Promise<void> {
	switch (call.usage) {
		case "u38614daa9cee5b978d7de69b86c9e15d": // seed
			return i38614daa9cee5b978d7de69b86c9e15d(call.args, call.ctx);
		default:
			throw new Error(`seed has no impl for ${call.usage}`);
	}
}
