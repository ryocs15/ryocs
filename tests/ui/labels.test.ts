// Icon-only buttons without an accessible name
const name = (b: any) =>
  (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || '').trim() ||
  b.getAttribute('aria-labelledby');
for (const k of Object.keys(R.CARD_OPTIONS || {}))
  try {
    R.setCardOpen(k, true);
  } catch {}
await RT.wait(300);
const l = [...document.querySelectorAll('button,[role=button],[role=switch]')]
  .filter((b) => !b.closest('[hidden]') && !name(b))
  .map((b) => b.outerHTML.slice(0, 140)); // a hidden button is not read out (e.g. #nextEvent with no upcoming event)
RT.equal('unnamed', l, []);
