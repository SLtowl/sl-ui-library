// Decorative miniatures follow the existing Product/Matte .pa cover composition.
// They are not interactive controls; full components keep their original controllers.
const paths={
 link:'<path d="m10.5 7.5 2.5-2.5a4.25 4.25 0 0 1 6 6l-2.5 2.5M13.5 16.5 11 19a4.25 4.25 0 0 1-6-6l2.5-2.5M9 15l6-6"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
 chat:'<path d="M5 18.5V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8z"/>',
 qr:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2"/>',
 down:'<path d="m7 10 5 5 5-5"/>',up:'<path d="m7 14 5-5 5 5"/>',
 wifi:'<path d="M3 9a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0M9 15a5 5 0 0 1 6 0"/><circle cx="12" cy="18" r=".8"/>',
 check:'<path pathLength="1" d="m5 12 4.5 4.5L19 7"/>',
 speaker:'<path d="M11 4 5 9H2v6h3l6 5V4ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
 play:'<path d="m9 6 9 6-9 6Z"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="3"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
 pin:'<path d="m16 3 5 5-4 1-3 5v3l-2 2-3-4-4-3 2-2h3l5-3 1-4ZM9 15l-6 6"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
const surface=(content,classes='')=>`<span class="gca-surface ${classes}">${content}</span>`;
const scene=(category,content)=>`<span class="gca-backdrop"></span><span class="pa gca gca-${category}">${content}</span>`;
const wave=[8,14,20,12,26,18,10,22,30,16,24,12,20,28,14,22,10,16,26,18,12,24,16,8].map(h=>`<i style="--h:${h}px"></i>`).join('');
export const collectionArt={
 buttons:scene('buttons',surface('<span>Generate</span><span class="gca-dots"><i></i><i></i><i></i></span>','gca-generate')+surface(['link','mail','chat','qr'].map(name=>`<span class="gca-bead">${icon(name)}</span>`).join(''),'gca-share')),
 inputs:scene('inputs',surface(icon('link')+'<span class="gca-value">sltowl.com</span>'+icon('down'),'gca-field')+surface('<span class="gca-value">$240.00</span><span class="gca-currency">USD</span>'+icon('down'),'gca-field')),
 selection:scene('toggles',surface(icon('wifi')+'<span class="gca-value">Wi-Fi</span><span class="gca-switch"></span>','gca-field')+surface('<i class="gca-selected"></i><span>Light</span><span>System</span><span>Dark</span>','gca-theme')),
 checkboxes:scene('checkboxes',surface('<span class="gca-box">'+icon('check')+'</span><span class="gca-value">Review the prototype</span>','gca-field')+surface('<span class="gca-progress-fill"></span><span>2 of 3 done</span>','gca-progress')),
 sliders:scene('sliders',surface(icon('speaker')+'<span>Volume</span><span class="gca-rail"><i></i><u></u></span>','gca-field')+surface('<span class="gca-play">'+icon('play')+'</span><span class="gca-wave">'+wave+'<svg class="gca-playhead" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><rect x="18" y="3" width="2.3" height="26" rx="1.1"/></svg></span><small>1:24</small>','gca-player')),
 feedback:scene('feedback',surface('<span class="gca-bead">'+icon('check')+'</span><span>Preview ready</span>','gca-notice')+surface('<span class="gca-bead">'+icon('check')+'</span><span>All changes saved</span>','gca-notice')),
 overlays:scene('overlays',surface('<span class="gca-overlay-head">New project<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></span><span class="gca-overlay-field">Website launch</span><span class="gca-overlay-actions"><i>Cancel</i><b>Create</b></span>','gca-window')+surface('<span>Project info</span>'+icon('up'),'gca-overlay-trigger')),
 navigation:scene('navigation',surface('<i class="gca-selected"></i><span>Overview</span><span>Activity</span><span>Files</span>','gca-theme')+surface('<span>Projects</span><span>›</span><span>Website</span><span>›</span><span>Assets</span>','gca-nav-trail')),
 menus:scene('menus',surface('<span class="gca-menu-row">'+icon('copy')+'<span>Duplicate draft</span><small>⌘D</small></span><span class="gca-menu-row">'+icon('pin')+'<span>Pin draft</span></span>','gca-menu')+surface(icon('more')+'<span>Quick actions</span>'+icon('up'),'gca-trigger'))
};
