// bundle: shipped
// Functions called from outside the bundle (Rust's evaluate_script, inline on…="f(…)" handlers in generated HTML) are on window in the shipped page
const { equal, truthy } = RT;
truthy('names collected', RT.NAMES.length >= 4); // Rust's four; inline handlers are not allowed by the page's security policy
equal(
  'every name is a function on window',
  RT.NAMES.filter((x) => typeof (window as any)[x] !== 'function'),
  [],
);
truthy('no test hook', !('R' in window));
