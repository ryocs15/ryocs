// Functions called from outside the bundle (Rust's evaluate_script, inline on…="f(…)" handlers in generated HTML) must be on window.
export function publish(o: Record<string, Function>): void {
  Object.assign(window, o);
}
