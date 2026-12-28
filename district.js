import {render} from './valley.js'
export {attributes,shader} from './valley.js'
export const local=true,schema={block:'u8',far:'bool',catalog:'u16',fitted:'u32'}
export function mesh(m,lod,t){const s=t.district;render(m,s,s.block,s.far)}
