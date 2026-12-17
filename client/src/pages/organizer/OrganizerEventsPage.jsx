import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getApiError } from '../../api/client'
import Badge from '../../components/Badge'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import Spinner from '../../components/Spinner'

export default function OrganizerEventsPage() {
  const [events, setEvents] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const response = await api.get('/events/mine')
      setEvents(response.data.events)
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load your events.'))
      setStatus('error')
    }
  }, [])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-bold uppercase tracking-[0.12em] text-crewup">Organizer workspace</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">My events</h1><p className="mt-2 text-slate-600">Create opportunities and bring a great crew together.</p></div>
        <Link to="/organizer/events/new" className="inline-flex min-h-11 items-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white hover:bg-indigo-800">Create an event</Link>
      </div>
      {status === 'loading' && <Spinner label="Loading your events" />}
      {status === 'error' && <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-900"><p role="alert">{error}</p><button onClick={load} className="mt-3 min-h-11 font-bold underline">Try again</button></div>}
      {status === 'ready' && events.length === 0 && <EmptyState title="Your first event starts here" description="Create a local opportunity and invite volunteers to take part." action={<Link to="/organizer/events/new" className="inline-flex min-h-11 items-center rounded-lg bg-crewup px-4 font-semibold text-white">Create an event</Link>} />}
      {status === 'ready' && events.length > 0 && <div className="grid gap-4 lg:grid-cols-2">{events.map((event) => (
        <Card key={event._id} className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><Badge status={event.filledCount < event.headcount ? 'open' : 'full'}>{event.filledCount < event.headcount ? 'Recruiting' : 'Full'}</Badge><span className="text-sm text-slate-500">{new Date(event.date).toLocaleDateString()}</span></div>
          <h2 className="mt-3 text-xl font-bold text-slate-950">{event.title}</h2>
          <p className="mt-1 text-sm text-slate-600">{event.city} · {event.venue}</p>
          <p className="mt-4 text-sm font-semibold text-slate-700">{event.filledCount} of {event.headcount} spots filled</p>
          <div className="mt-5 grid grid-cols-2 gap-3"><Link to={`/organizer/events/${event._id}/applicants`} className="flex min-h-11 items-center justify-center rounded-lg bg-crewup px-3 text-sm font-semibold text-white hover:bg-indigo-800">View applicants</Link><Link to={`/organizer/events/${event._id}/check-in`} className="flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">Check in</Link></div>
        </Card>
      ))}</div>}
    </div>
  )
}
