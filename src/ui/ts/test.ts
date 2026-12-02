// Test build only: modules register setters here inside TEST: blocks; R.set (main.ts) calls them. Unused, so not in the shipped build.
export const setters: Record<string, (v: any) => void> = {}; // why any: each setter takes its own variable's type (see the TEST blocks)
