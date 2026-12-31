// Standalone preview only. All service responses here are simulated.
const root = document.querySelector('.pb-search');
const control = SLSearch.mount(root, {
  items: ['Subscribe', 'Download', 'Email sign-in', 'Toggle', 'Tabs', 'Slider'],
  suggest: ['Subscribe', 'Email sign-in', 'Slider']
});
window.addEventListener('pagehide', e => { if (!e.persisted) control.destroy(); });

// Application wiring example. Replace the preview above with your own
// handlers, endpoints and form elements before using this in a project.
// // Pass items, as strings or { name, tag }, or search(query, { signal }) for server results. suggest fills the list before typing. onPick(item) runs when a result is chosen.
// SLSearch.mount(document.querySelector('.pb-search'), {
//   // Ask your server; return strings or { name, tag }.
//   search: async (query, { signal }) => (await fetch('/api/search?q=' + encodeURIComponent(query), { signal })).json(),
//   onPick: item => location.assign('/components/' + encodeURIComponent(item.name)),
// });
