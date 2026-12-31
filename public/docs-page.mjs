import {initialEntry} from '/kit/cde9d5f96f5c608158b5/visit.mjs'
import {mountReviewHeader} from './site-shell/review-header.mjs';import {setupGuide} from '/kit/cde9d5f96f5c608158b5/reading.mjs';
export function mount(visit){


const $=s=>document.querySelector(s),PS5='In Windows PowerShell 5, run the two commands separately';
// Commands as documented in docs/agents.md and the README.
const WAYS={claude:{cmd:'claude plugin marketplace add SLtowl/sl-ui-library && claude plugin install sl-ui-library@sl-ui-library',note:PS5},codex:{cmd:'codex plugin marketplace add SLtowl/sl-ui-library && codex plugin add sl-ui-library@sl-ui-library',note:PS5},zip:{note:'A ZIP copy does not update by itself. Download it again for new components'}};
mountReviewHeader({current:'Docs'});setupGuide(WAYS);

}
initialEntry(import.meta.url,mount)
