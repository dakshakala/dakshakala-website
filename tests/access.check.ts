/* Access-rule smoke test: run with `npx tsx tests/access.check.ts` against a local database. */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const ok = (cond: boolean, msg: string) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`)
  if (!cond) process.exitCode = 1
}
const denied = async (fn: () => Promise<unknown>) => {
  try {
    await fn()
    return false
  } catch {
    return true
  }
}

const run = async () => {
  const payload = await getPayload({ config })
  const stamp = Date.now()

  const owner = await payload.create({ collection: 'users', data: { name: 'Owner', email: `owner${stamp}@t.dk`, password: 'Owner-pass-123!', roles: ['owner'] } })

  // Public sign-up trying to become owner
  const sneaky = await payload.create({ collection: 'users', overrideAccess: false, data: { name: 'Sneaky', email: `s${stamp}@t.dk`, password: 'Student-pass-123!', roles: ['owner'] } })
  ok(JSON.stringify(sneaky.roles) === '["student"]', 'public sign-up is forced to the student role')

  const other = await payload.create({ collection: 'users', data: { name: 'Other', email: `o${stamp}@t.dk`, password: 'Student-pass-123!', roles: ['student'] } })

  const form = await payload.create({ collection: 'art-forms', user: owner, data: { name: 'Madhubani' } })
  ok(form.slug === 'madhubani', 'slug filled from the name')
  const master = await payload.create({ collection: 'masters', user: owner, data: { name: '[Master name]', artForm: form.id } })
  const course = await payload.create({ collection: 'courses', user: owner, data: { title: 'Madhubani Foundations', artForm: form.id, master: master.id, kind: 'paid', format: 'online', priceINR: 4000, priceUSD: 60 } })
  const batch = await payload.create({ collection: 'batches', user: owner, data: { course: course.id, label: 'Saturdays', startsAt: new Date().toISOString(), whatsappGroupLink: 'https://chat.whatsapp.com/secret', sessionsList: [{ startsAt: new Date().toISOString(), meetLink: 'https://meet.google.com/secret' }] } })

  // Student actions
  const mine = await payload.create({ collection: 'enrolments', user: sneaky, overrideAccess: false, data: { student: other.id, batch: batch.id, status: 'confirmed', consent: { terms: true } } })
  ok(mine.student === sneaky.id || (mine.student as { id: number })?.id === sneaky.id, 'a student can only enrol themselves')
  ok(mine.status === 'pending', 'a student cannot mark their own enrolment confirmed')

  const theirs = await payload.create({ collection: 'enrolments', user: owner, data: { student: other.id, batch: batch.id, consent: { terms: true } } })
  const seen = await payload.find({ collection: 'enrolments', user: sneaky, overrideAccess: false })
  ok(seen.docs.every((d) => d.id !== theirs.id), 'a student cannot see other students’ enrolments')

  ok(await denied(() => payload.update({ collection: 'enrolments', id: mine.id, user: sneaky, overrideAccess: false, data: { status: 'confirmed' } })), 'a student cannot update an enrolment')
  ok(await denied(() => payload.update({ collection: 'users', id: sneaky.id, user: sneaky, overrideAccess: false, data: { roles: ['owner'] } })).then(async (d) => d || (await payload.findByID({ collection: 'users', id: sneaky.id })).roles?.join() === 'student'), 'a student cannot promote themselves')
  ok(await denied(() => payload.create({ collection: 'pages', user: sneaky, overrideAccess: false, data: { title: 'Hacked', slug: 'hacked' } as never })), 'a student cannot create site pages')
  ok(await denied(() => payload.create({ collection: 'redirects', user: sneaky, overrideAccess: false, data: { from: '/a', to: { type: 'custom', url: 'https://evil.example' } } as never })), 'a student cannot add redirects')
  ok(await denied(() => payload.find({ collection: 'discount-codes', user: sneaky, overrideAccess: false })), 'discount codes are hidden from students')

  const b = await payload.findByID({ collection: 'batches', id: batch.id, user: sneaky, overrideAccess: false })
  ok(!b.whatsappGroupLink && !b.sessionsList?.[0]?.meetLink, 'Meet links and WhatsApp group link are hidden from students in the API')

  const pub = await payload.find({ collection: 'masters', overrideAccess: false })
  ok(pub.docs.length >= 1, 'visitors can read active masters')
  ok(await denied(() => payload.find({ collection: 'users', overrideAccess: false })).then(async (d) => d || (await payload.find({ collection: 'users', overrideAccess: false })).docs.length === 0), 'visitors cannot list users')

  process.exit()
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
