import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getApiError } from '../../api/client'
import Badge from '../../components/Badge'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import Spinner from '../../components/Spinner'

function EventCard({ event }) {
  const date = new Date(event.date)
  const open = event.filledCount < event.headcount
  return (
    <Card className="flex h-full flex-col p-5 transition hover:border-indigo-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <Badge status={open ? 'open' : 'full'}>{open ? 'Spots open' : 'Full'}</Badge>
        <span className="shrink-0 text-sm font-semibold text-slate-500">{date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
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
  const [events, setEvents] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const response = await api.get('/events')
      setEvents(response.data.events)
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load events.'))
      setStatus('error')
    }
  }, [])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-crewup">Find your next good thing</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Volunteer events</h1>
        <p className="mt-2 text-slate-600">Show up for your community. Leave it a little better.</p>
      </div>
      {status === 'loading' && <Spinner label="Finding events" />}
      {status === 'error' && <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-900"><p role="alert">{error}</p><button onClick={load} className="mt-3 min-h-11 font-bold underline underline-offset-4">Try again</button></div>}
      {status === 'ready' && events.length === 0 && <EmptyState title="No events yet" description="New opportunities are on the way. Check back soon." />}
      {status === 'ready' && events.length > 0 && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{events.map((event) => <EventCard key={event._id} event={event} />)}</div>}
    </div>
  )
}
