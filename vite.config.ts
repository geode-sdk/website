import adapter from "@sveltejs/adapter-node";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import { enhancedImages } from "@sveltejs/enhanced-img";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    plugins: [enhancedImages(), sveltekit({ preprocess: [vitePreprocess({})], adapter: adapter() }), tailwindcss()],
});
