import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, CheckCircle2, MapPin, Menu, Users, X } from 'lucide-react'
import api, { getApiError } from '../api/client'
import Badge from '../components/Badge'
import Card from '../components/Card'
import EmptyState from '../components/EmptyState'
import Spinner from '../components/Spinner'

const cities = [
  { name: 'Mumbai', tint: 'from-rose-100 to-orange-50', symbol: 'M' },
  { name: 'Delhi', tint: 'from-amber-100 to-yellow-50', symbol: 'D' },
  { name: 'Bengaluru', tint: 'from-emerald-100 to-teal-50', symbol: 'B' },
  { name: 'Chennai', tint: 'from-indigo-100 to-violet-50', symbol: 'C' },
]
const COPYRIGHT_YEAR = new Date().getFullYear()

const faqs = [
  ['What is CrewUp?', 'CrewUp helps volunteers discover local events and gives organizers a place to share opportunities and manage applications.'],
  ['Who can volunteer?', 'Volunteers must be at least 18 years old and confirm this when creating an account.'],
  ['Does it cost anything to join?', 'Creating an account and browsing opportunities on CrewUp is free. Event details may include pay or other perks.'],
  ['How do I apply?', 'Create a volunteer account, browse events, and open an event to review its details and apply.'],
]

function upcomingEventsFrom(events) {
  return events.filter((event) => new Date(event.date) >= new Date()).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 3)
}

function EventPreview({ event }) {
  const open = event.filledCount < event.headcount
  return <Card className="flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-md">
    <div className="flex items-center justify-between gap-3"><Badge status={open ? 'open' : 'full'}>{open ? 'Spots open' : 'Full'}</Badge><span className="text-xs font-semibold text-slate-500">{new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></div>
    <h3 className="mt-4 text-lg font-bold tracking-tight text-slate-950">{event.title}</h3>
    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{event.description}</p>
    <div className="mt-auto pt-5"><p className="text-sm font-semibold text-slate-800">{event.roleName}</p><p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><MapPin size={15} />{event.city} · {event.venue}</p>
      <Link to="/register" className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-crewup px-4 text-sm font-semibold text-white transition hover:bg-indigo-800">Explore event <ArrowRight size={16} /></Link>
    </div>
  </Card>
}

export default function LandingPage() {
  const [events, setEvents] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  async function loadEvents() {
    try {
      const response = await api.get('/events')
      setEvents(upcomingEventsFrom(response.data.events))
      setError('')
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load upcoming events.'))
      setStatus('error')
    }
  }

  useEffect(() => {
    let active = true
    api.get('/events').then((response) => {
      if (!active) return
      setEvents(upcomingEventsFrom(response.data.events))
      setError('')
      setStatus('ready')
    }).catch((requestError) => {
      if (!active) return
      setError(getApiError(requestError, 'We couldn’t load upcoming events.'))
      setStatus('error')
    })
    return () => { active = false }
  }, [])

  return <div className="min-h-screen overflow-hidden bg-white text-slate-900">
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="text-xl font-black tracking-tight text-crewup">CrewUp<span className="text-sunrise">.</span></Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation"><a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-slate-950">How it works</a><a href="#events" className="text-sm font-medium text-slate-600 hover:text-slate-950">Find events</a><a href="#organizers" className="text-sm font-medium text-slate-600 hover:text-slate-950">For organizers</a></nav>
        <div className="hidden items-center gap-3 md:flex"><Link to="/login" className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100">Log in</Link><Link to="/register" className="inline-flex min-h-11 items-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white hover:bg-indigo-800">Get started</Link></div>
        <button aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} className="flex size-11 items-center justify-center rounded-lg border border-slate-200 md:hidden" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
      {menuOpen && <nav className="grid gap-1 border-t border-slate-200 bg-white p-4 md:hidden"><a className="flex min-h-11 items-center px-3 text-sm font-medium" href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a><a className="flex min-h-11 items-center px-3 text-sm font-medium" href="#events" onClick={() => setMenuOpen(false)}>Find events</a><a className="flex min-h-11 items-center px-3 text-sm font-medium" href="#organizers" onClick={() => setMenuOpen(false)}>For organizers</a><div className="grid grid-cols-2 gap-2 pt-2"><Link className="flex min-h-11 items-center justify-center rounded-lg border border-slate-200 text-sm font-semibold" to="/login">Log in</Link><Link className="flex min-h-11 items-center justify-center rounded-lg bg-crewup text-sm font-semibold text-white" to="/register">Get started</Link></div></nav>}
    </header>

    <main>
      <section className="relative isolate bg-slate-50">
        <div className="absolute -right-24 -top-24 -z-10 size-80 rounded-full bg-indigo-100/80 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 md:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-28">
          <div><span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-crewup"><span className="size-2 rounded-full bg-sunrise" /> Find your place to help</span>
            <h1 className="mt-6 max-w-2xl text-4xl font-black leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">Good things happen when we <span className="text-crewup">show up.</span></h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">Find meaningful local events, lend a hand, and meet people who care about their community.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link to="/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-crewup px-6 text-sm font-bold text-white shadow-sm hover:bg-indigo-800">Find an event <ArrowRight size={17} /></Link><a href="#how-it-works" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-300 bg-white px-6 text-sm font-bold text-slate-800 hover:bg-slate-50">See how it works</a></div>
            <div className="mt-8 flex items-center gap-3 text-sm text-slate-600"><div className="flex -space-x-2"><span className="grid size-8 place-items-center rounded-full border-2 border-slate-50 bg-amber-200 text-xs font-bold text-amber-900">✦</span><span className="grid size-8 place-items-center rounded-full border-2 border-slate-50 bg-indigo-200 text-xs font-bold text-indigo-900">♥</span><span className="grid size-8 place-items-center rounded-full border-2 border-slate-50 bg-emerald-200 text-xs font-bold text-emerald-900">+</span></div><span>Small acts. Shared effort. Stronger communities.</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-amber-100 via-indigo-100 to-emerald-100 blur-sm" />
            <div className="relative rounded-2xl border border-white bg-white p-4 shadow-xl sm:p-6">
              <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-crewup">A good day starts here</p><p className="mt-1 text-xl font-bold">Make time for your city</p></div><span className="grid size-11 place-items-center rounded-xl bg-amber-100 text-amber-700"><CalendarDays size={21} /></span></div>
              <div className="mt-5 grid gap-3">
                {[['Community garden morning', 'Green spaces · This weekend', 'bg-emerald-100 text-emerald-700', '✿'], ['Local food drive', 'Community care · Upcoming', 'bg-amber-100 text-amber-700', '♡'], ['Neighborhood clean-up', 'Outdoor action · Join a crew', 'bg-indigo-100 text-indigo-700', '⌁']].map(([title, detail, style, icon]) => <div key={title} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><span className={`grid size-11 shrink-0 place-items-center rounded-lg text-xl ${style}`}>{icon}</span><div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{title}</p><p className="mt-1 truncate text-xs text-slate-500">{detail}</p></div><ArrowRight size={16} className="ml-auto shrink-0 text-slate-400" /></div>)}
              </div><div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-600"><Users size={15} className="text-crewup" />Your next opportunity is just around the corner.</div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="mx-auto max-w-7xl"><div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold uppercase tracking-[.15em] text-crewup">Simple by design</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">A few steps to make a difference</h2><p className="mt-3 text-slate-600">From finding the right opportunity to showing up ready.</p></div><div className="mt-10 grid gap-4 md:grid-cols-3">{[['01', 'Discover', 'Browse local opportunities and find an event that fits your interests and schedule.', MapPin], ['02', 'Apply', 'Read the event details and send your application in a few taps.', CalendarDays], ['03', 'Show up', 'Meet your crew, take part, and keep track of your applications.', CheckCircle2]].map(([number, title, description, Icon]) => <Card key={number} className="p-6 sm:p-7"><div className="flex items-center justify-between"><span className="grid size-12 place-items-center rounded-xl bg-indigo-50 text-crewup"><Icon size={23} /></span><span className="text-sm font-black tracking-widest text-slate-300">{number}</span></div><h3 className="mt-6 text-xl font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></Card>)}</div></div></section>

      <section id="events" className="scroll-mt-20 bg-slate-50 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-[.15em] text-crewup">Find your next good thing</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Upcoming events</h2><p className="mt-3 text-slate-600">Real opportunities shared by organizers on CrewUp.</p></div><Link to="/register" className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-crewup hover:text-indigo-800 sm:self-auto">Browse all events <ArrowRight size={16} /></Link></div>
        <div className="mt-8">{status === 'loading' && <Spinner label="Loading upcoming events" />}{status === 'error' && <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-900"><p role="alert">{error}</p><button onClick={loadEvents} className="mt-3 min-h-11 font-bold underline">Try again</button></div>}{status === 'ready' && events.length === 0 && <EmptyState title="No upcoming events yet" description="Check back soon for new opportunities in your area." />}{status === 'ready' && events.length > 0 && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{events.map((event) => <EventPreview key={event._id} event={event} />)}</div>}</div>
      </div></section>

      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-[.15em] text-crewup">Close to home</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Find your city</h2><p className="mt-3 text-slate-600">Community starts on your own streets.</p></div><Link to="/events" className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-crewup">Explore local events <ArrowRight size={16} /></Link></div><div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{cities.map((city) => <Link key={city.name} to="/events" className={`group relative flex min-h-36 flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br ${city.tint} p-4 transition hover:-translate-y-1 hover:shadow-md sm:min-h-44 sm:p-5`}><span className="absolute -right-3 -top-8 text-8xl font-black text-white/70 transition group-hover:scale-110">{city.symbol}</span><MapPin className="relative text-slate-700" size={20} /><span className="relative flex items-center justify-between text-base font-bold text-slate-900">{city.name}<ArrowRight size={16} /></span></Link>)}</div></div></section>

      <section id="organizers" className="scroll-mt-20 px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20"><div className="mx-auto grid max-w-7xl overflow-hidden rounded-2xl bg-crewup md:grid-cols-2"><div className="p-7 text-white sm:p-10 lg:p-14"><p className="text-sm font-bold uppercase tracking-[.15em] text-indigo-200">For organizers</p><h2 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">Bring the right people together.</h2><p className="mt-4 max-w-lg leading-7 text-indigo-100">Share an opportunity, review applications, and coordinate with volunteers in one place.</p><Link to="/register" className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-crewup hover:bg-indigo-50">Create an organizer account <ArrowRight size={16} /></Link></div><div className="grid content-center gap-3 bg-indigo-800/50 p-7 sm:p-10 lg:p-14">{['Post an event with the details volunteers need', 'Review applications and build your crew', 'Check volunteers in on event day'].map((item) => <div key={item} className="flex items-start gap-3 rounded-xl border border-white/15 bg-white/10 p-4 text-sm font-medium leading-6 text-white"><CheckCircle2 className="mt-0.5 shrink-0 text-amber-300" size={19} />{item}</div>)}</div></div></section>

      <section className="bg-slate-50 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="mx-auto max-w-3xl"><div className="text-center"><p className="text-sm font-bold uppercase tracking-[.15em] text-crewup">Good to know</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Frequently asked questions</h2></div><div className="mt-8 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-5 sm:px-7">{faqs.map(([question, answer]) => <details key={question} className="group py-5"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-900 [&::-webkit-details-marker]:hidden">{question}<span className="text-xl text-crewup transition group-open:rotate-45">+</span></summary><p className="pb-2 pr-8 text-sm leading-6 text-slate-600">{answer}</p></details>)}</div></div></section>
    </main>

    <footer className="border-t border-slate-200 bg-white px-4 py-8 sm:px-6 lg:px-8"><div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"><div><Link to="/" className="text-lg font-black tracking-tight text-crewup">CrewUp<span className="text-sunrise">.</span></Link><p className="mt-1 text-sm text-slate-500">Good work starts with showing up.</p></div><nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-600"><a href="#events" className="py-2 hover:text-crewup">Events</a><a href="#organizers" className="py-2 hover:text-crewup">Organizers</a><Link to="/terms" className="py-2 hover:text-crewup">Terms</Link><Link to="/privacy" className="py-2 hover:text-crewup">Privacy</Link><a href="mailto:support@crewup.example" className="py-2 hover:text-crewup">Contact</a></nav></div><div className="mx-auto mt-6 max-w-7xl border-t border-slate-100 pt-5 text-xs text-slate-500">© {COPYRIGHT_YEAR} CrewUp. Made for people who show up.</div></footer>
  </div>
}
