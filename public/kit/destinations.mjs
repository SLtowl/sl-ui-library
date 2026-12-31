// Shared by the section rail and the links under Manual setup.
// Add a destination only when its route is available.
export const destinations=[
  {id:'components',name:'Components',path:'/catalog/',mark:`
    <path class="layer-top" d="M10.85 2.8a2.65 2.65 0 0 1 2.3 0l7.73 3.75a.94.94 0 0 1 0 1.7L13.15 12a2.65 2.65 0 0 1-2.3 0L3.12 8.25a.94.94 0 0 1 0-1.7Z" fill="currentColor" fill-opacity=".1"/>
    <path d="m2.6 12.1 8.24 4a2.65 2.65 0 0 0 2.32 0l8.24-4"/>
    <path class="layer-base" d="m2.6 16.5 8.24 4a2.65 2.65 0 0 0 2.32 0l8.24-4"/>`},
  {id:'motion',name:'Motion',path:'/motion/',mark:`
    <g fill="currentColor" stroke="none">
      <circle cx="6.4" cy="12" r="6.4" opacity=".21"/>
      <circle cx="11.9" cy="12" r="6.4" opacity=".44"/>
      <circle cx="17.4" cy="12" r="6.4"/>
    </g>`}
]

export function symbol({id,mark}){
  return '<svg aria-hidden="true" class="kit-symbol symbol-'+id+'" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+mark+'</svg>'
}
