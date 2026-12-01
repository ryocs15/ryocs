// Globals the page builder (tests/ui/calis.py) injects before each test runs.
type AppModules = typeof import('../../src/ui/ts/all');

// R reads every module's exports live. Keys are checked against the modules; values stay `any` until the
// modules are typed (they are @ts-nocheck now, so their inferred types are not trustworthy).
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
  esit(label: string, got: unknown, want: unknown): void;
  dogru(label: string, value: unknown): void;
  bek(ms: number): Promise<void>;
  q(selector: string): any;
}

declare const R: AppNamespace;
declare const RT: TestHelpers;

// tests/sonraki.test.ts runs under node; @types/node is not a dependency.
declare const require: (id: string) => any;
declare const __dirname: string;

// The test page is one script: these app bindings (not module exports) are also visible to tests as bare names.
declare const L: any;
declare const Lf: any;
declare const Ln: any;
declare const DIL: any;
declare const LOC: any;
declare const SOZ: any;
declare const TEMALAR: any;

// Tests look elements up by CSS selector in the app's own markup: results are loosely typed.
interface ParentNode {
  querySelector(selectors: string): any;
  querySelectorAll(selectors: string): NodeListOf<any>;
}
