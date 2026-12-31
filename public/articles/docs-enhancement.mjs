import {initialEntry} from '/kit/cde9d5f96f5c608158b5/visit.mjs'
import {mount as setup} from '../docs-page.mjs'
import {mount as articles} from './runtime.mjs'
export async function mount(visit){



setup(visit)
await articles(visit)

}
await initialEntry(import.meta.url,mount)
