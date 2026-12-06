import type { ServerMod } from "#lib/api/models/mod.ts";
import { createContext } from "svelte";

export const [getModContext, setModContext] = createContext<ServerMod>();
