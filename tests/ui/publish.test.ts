// bundle: shipped
// Functions called from outside the bundle (Rust's evaluate_script, inline on…="f(…)" handlers in generated HTML) are on window in the shipped page
const { esit, dogru } = RT;
dogru('names collected', RT.NAMES.length > 4);
esit(
  'every name is a function on window',
  RT.NAMES.filter((x) => typeof (window as any)[x] !== 'function'),
  [],
);
dogru('no test hook', !('R' in window));
