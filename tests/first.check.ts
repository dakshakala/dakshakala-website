import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'
const p = await getPayload({ config })
const a = await p.create({ collection: 'users', overrideAccess: false, data: { name: 'First', email: 'first@t.dk', password: 'First-pass-123!' } })
const b = await p.create({ collection: 'users', overrideAccess: false, data: { name: 'Second', email: 'second@t.dk', password: 'Second-pass-123!', roles: ['owner'] } })
console.log('first:', a.roles, 'second:', b.roles); process.exit()
