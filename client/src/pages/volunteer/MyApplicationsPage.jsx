import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import api, { getApiError } from '../../api/client'
import Badge from '../../components/Badge'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import Spinner from '../../components/Spinner'

function ApplicationCard({ application }) {
  const event = application.eventId
  return (
    <Card className="grid gap-5 p-4 sm:grid-cols-[1fr_auto] sm:p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge status={application.status} />
          <span className="text-sm text-slate-500">Applied {new Date(application.createdAt).toLocaleDateString()}</span>
        </div>
        <h2 className="mt-3 text-xl font-bold text-slate-950">{event?.title || 'Event details unavailable'}</h2>
        {event && <p className="mt-1 text-sm text-slate-600">{new Date(event.date).toLocaleDateString()} · {event.city} · {event.venue}</p>}
        {event && <p className="mt-2 text-sm font-semibold text-slate-700">Role: {event.roleName}</p>}
        {event && <Link to={`/events/${event._id}`} className="mt-3 inline-flex min-h-11 items-center font-semibold text-crewup underline underline-offset-4">View event details</Link>}
      </div>

      {application.checkInCode && (
        <div className="flex items-center gap-4 rounded-lg bg-slate-50 p-3 sm:flex-col sm:justify-center">
          <QRCodeSVG value={application.checkInCode} size={92} title={`Check-in QR for ${event?.title || 'event'}`} />
          <div className="sm:text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Check-in code</p>
            <p className="mt-1 font-mono text-lg font-bold tracking-wider text-slate-950">{application.checkInCode}</p>
          </div>
        </div>
      )}
    </Card>
  )
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const response = await api.get('/me/applications')
      setApplications(response.data.applications)
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load your applications.'))
      setStatus('error')
    }
  }, [])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-crewup">Your volunteer journey</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">My applications</h1>
        <p className="mt-2 text-slate-600">Keep up with every opportunity you’ve joined.</p>
      </div>
      {status === 'loading' && <Spinner label="Loading applications" />}
      {status === 'error' && <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-900"><p role="alert">{error}</p><button onClick={load} className="mt-3 min-h-11 font-bold underline">Try again</button></div>}
      {status === 'ready' && applications.length === 0 && <EmptyState title="No applications yet" description="Find an event that matters to you and apply to get started." action={<Link to="/events" className="inline-flex min-h-11 items-center rounded-lg bg-crewup px-4 font-semibold text-white">Explore events</Link>} />}
      {status === 'ready' && applications.length > 0 && <div className="grid gap-4">{applications.map((application) => <ApplicationCard key={application._id} application={application} />)}</div>}
    </div>
  )
}
