// lang: en
// A count of 1 takes the singular (Ln's English singular), more takes the plural; Turkish has one form
const { equal } = RT;
equal(
  'English',
  [1, 2].map((n) => n + Ln(' tasks', n, ' task')),
  ['1 task', '2 tasks'],
);
equal('no singular given: the plural stays', Ln(' rounds', 1), ' rounds');
