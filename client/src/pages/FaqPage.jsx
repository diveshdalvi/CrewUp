import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import PageSeo from '../components/PageSeo'
import Card from '../components/Card'

const groups = [
  ['Volunteers', [
    ['Who can join?', 'People aged 18 or over. Age is checked from your date of birth.'],
    ['Does it cost anything?', 'No, it is free for volunteers.'],
    ['Are roles paid?', 'Some are paid and some are free or give perks. Each event page shows which. Automatic payouts are coming soon.'],
    ['What is the trust score?', 'A number from 0 to 100 that starts at 70. Attending on time raises it; not showing up lowers it. You can see the reason for every change.'],
    ['How does check-in work?', 'Show your QR code or code to the organizer. They scan or type it.'],
    ['What if I cannot attend?', 'Cancel as early as you can. Early cancellations cost nothing.'],
    ['Why do I need a complete profile to apply?', 'Organizers need to know who is coming.'],
  ]],
  ['Organizers', [['How do organizers get started?', 'Create an organizer account, post an event, and accept applicants.']]],
  ['Safety and privacy', [['What happens to my data?', 'We store only what the app needs. See the privacy page for the current placeholder details.']]],
]

export default function FaqPage() {
  return <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16"><PageSeo title="FAQ" description="Answers about volunteering, organizing events, trust scores, and privacy on CrewUp." /><PageHeader eyebrow="CrewUp help" title="Frequently asked questions" description="Clear answers about finding events, applying, and showing up." />
    <div className="grid gap-8">{groups.map(([group, items]) => <section key={group} aria-labelledby={`faq-${group}`}><h2 id={`faq-${group}`} className="mb-3 text-xl font-bold">{group}</h2><Card className="divide-y divide-slate-200 px-5 dark:divide-slate-700 sm:px-7">{items.map(([question, answer]) => <details key={question} className="group py-4"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 marker:hidden dark:text-white">{question}<span aria-hidden="true" className="text-xl text-crewup transition group-open:rotate-45">+</span></summary><p className="pb-2 pr-8 text-sm leading-6 text-slate-600 dark:text-slate-300">{answer}</p></details>)}</Card></section>)}</div>
    <p className="mt-10 text-sm text-slate-600 dark:text-slate-300">Still have a question? <Link className="font-semibold text-crewup underline" to="/contact">Contact CrewUp</Link>.</p>
  </div>
}
