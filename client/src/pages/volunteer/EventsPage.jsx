import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { getApiError } from '../../api/client'
import Badge from '../../components/Badge'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import Spinner from '../../components/Spinner'

const cities = ['Mumbai', 'Delhi', 'Bengaluru', 'Chennai']

function EventCard({ event }) {
  const date = new Date(event.date)
  const open = event.filledCount < event.headcount
  return (
    <Card className="flex h-full flex-col p-5 transition hover:border-indigo-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <Badge status={open ? 'open' : 'full'}>{open ? 'Spots open' : 'Full'}</Badge>
        <span className="shrink-0 text-sm font-semibold text-slate-500">{date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', month: 'short', day: 'numeric' })}</span>
      </div>
      <h2 className="mt-4 text-xl font-bold text-slate-950">{event.title}</h2>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{event.description}</p>
      <div className="mt-auto pt-5 text-sm text-slate-600">
        <p className="font-semibold text-slate-800">{event.roleName}</p>
        <p className="mt-1">{event.city} · {event.venue}</p>
        <Link to={`/events/${event._id}`} className="mt-4 flex min-h-11 items-center justify-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white hover:bg-indigo-800">View event</Link>
      </div>
    </Card>
  )
}

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.toString()
  const [events, setEvents] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const response = await api.get(query ? `/events?${query}` : '/events')
      setEvents(response.data.events)
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load events.'))
      setStatus('error')
    }
  }, [query])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  function updateFilter(field, value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(field, value)
    else next.delete(field)
    setSearchParams(next)
  }

  function clearFilters() {
    setSearchParams({})
  }

  const hasFilters = Boolean(query)

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-crewup">Find your next good thing</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Volunteer events</h1>
        <p className="mt-2 text-slate-600">Show up for your community. Leave it a little better.</p>
      </div>
      <section aria-label="Filter events" className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="grid gap-1.5"><label htmlFor="event-type" className="text-sm font-semibold text-slate-700">Event type</label><select id="event-type" value={searchParams.get('type') || ''} onChange={(event) => updateFilter('type', event.target.value)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base"><option value="">All events</option><option value="paid">Paid</option><option value="free">Free</option></select></div>
          <div className="grid gap-1.5"><label htmlFor="event-city" className="text-sm font-semibold text-slate-700">City</label><select id="event-city" value={searchParams.get('city') || ''} onChange={(event) => updateFilter('city', event.target.value)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base"><option value="">All cities</option>{cities.map((city) => <option key={city} value={city}>{city}</option>)}</select></div>
          <div className="grid gap-1.5"><label htmlFor="event-from" className="text-sm font-semibold text-slate-700">From</label><input id="event-from" type="date" value={searchParams.get('from') || ''} onChange={(event) => updateFilter('from', event.target.value)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base" /></div>
          <div className="grid gap-1.5"><label htmlFor="event-to" className="text-sm font-semibold text-slate-700">To</label><input id="event-to" type="date" value={searchParams.get('to') || ''} onChange={(event) => updateFilter('to', event.target.value)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base" /></div>
          <div className="grid gap-1.5"><label htmlFor="event-sort" className="text-sm font-semibold text-slate-700">Sort by</label><select id="event-sort" value={searchParams.get('sort') || 'date'} onChange={(event) => updateFilter('sort', event.target.value === 'date' ? '' : event.target.value)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base"><option value="date">Soonest</option><option value="pay">Highest pay</option></select></div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-slate-500">Date filters use India Standard Time and include both selected dates.</p>{hasFilters && <button type="button" onClick={clearFilters} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-crewup underline underline-offset-4">Clear filters</button>}</div>
      </section>
      {status === 'loading' && <Spinner label="Finding events" />}
      {status === 'error' && <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-900"><p role="alert">{error}</p><button onClick={load} className="mt-3 min-h-11 font-bold underline underline-offset-4">Try again</button></div>}
      {status === 'ready' && events.length === 0 && <EmptyState title={hasFilters ? 'No events match these filters' : 'No events yet'} description={hasFilters ? 'Try changing your filters or clear them to see all events.' : 'New opportunities are on the way. Check back soon.'} action={hasFilters && <button type="button" onClick={clearFilters} className="inline-flex min-h-11 items-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white">Clear filters</button>} />}
      {status === 'ready' && events.length > 0 && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{events.map((event) => <EventCard key={event._id} event={event} />)}</div>}
    </div>
  )
}
