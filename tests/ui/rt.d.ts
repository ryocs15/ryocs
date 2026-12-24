// Globals the page builder (tests/ui/run.py) injects before each test runs.
type AppModules = typeof import('../../src/ui/ts/all');

// R reads every module's exports live. Keys are checked against the modules; values stay `any` because the tests set up
// partial state and fixtures (typing R from the module types gives about 100 errors in the test files).
type AppNamespace = { [K in keyof AppModules]: any } & {
  set(o: Record<string, any>): void;
  lastMenu(): any[];
};

interface TestHelpers {
  ok: number;
  fail: string[];
  FIX: Record<string, any>;
  NAMES: string[];
  SHIPPED: string;
  equal(label: string, got: unknown, want: unknown): void;
  truthy(label: string, value: unknown): void;
  wait(ms: number): Promise<void>;
  q(selector: string): any;
}

declare const R: AppNamespace;
declare const RT: TestHelpers;

// tests/next.test.ts runs under node; @types/node is not a dependency.
declare const require: (id: string) => any;
declare const __dirname: string;

// Bindings of the two inline scripts that run first (src/ui/ts/boot.ts, splash.ts). Those files are plain scripts, so under
// the main tsconfig their top-level names are globals by themselves; this config makes every file a module, so they are restated here.
declare const LANG: string;
declare const REGION: string;
declare const DICT: Record<string, string>;
declare const PLURALS: Intl.PluralRules;
declare const LOC: string;
declare const L: (en: string) => string;
declare const Ln: (en: string, n: number, en1?: string) => string;
declare const Lf: (en: string, ...a: (string | number | null | undefined)[]) => string;
declare const pct: (x: number | string) => string;
declare const STORAGE: { readonly old: readonly string[]; readonly [name: string]: any };
declare const THEMES: Record<
  string,
  { stored?: string; name: string; k?: number; r: string[]; glass?: string; vars?: string }
>;
declare const LOOK_VALUES: Record<'style' | 'textSize' | 'corners' | 'spacing', string[]>;
declare function themeRules(): string;
declare const greetName: (s: string, a: string | undefined) => string;
declare function greeting(n: Date, d?: { sunrise?: string[]; sunset?: string[] } | null): string;
declare const savedSun: () => any; // JSON.parse of localStorage.gunes

// Tests look elements up by CSS selector in the app's own markup: results are loosely typed.
interface ParentNode {
  querySelector(selectors: string): any;
  querySelectorAll(selectors: string): NodeListOf<any>;
}
