import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { getApiError } from '../../api/client'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Spinner from '../../components/Spinner'

export default function EventDetailPage() {
  const { eventId } = useParams()
  const [event, setEvent] = useState(null)
  const [application, setApplication] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [applying, setApplying] = useState(false)
  const [profileIncomplete, setProfileIncomplete] = useState(false)

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const [eventResponse, applicationsResponse] = await Promise.all([
        api.get(`/events/${eventId}`),
        api.get('/me/applications').catch((requestError) => {
          if (requestError?.response?.data?.error?.code === 'ONBOARDING_REQUIRED') {
            return { data: { applications: [] } }
          }
          throw requestError
        }),
      ])
      setEvent(eventResponse.data.event)
      setApplication(applicationsResponse.data.applications.find((item) => item.eventId?._id === eventId) || null)
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load this event.'))
      setStatus('error')
    }
  }, [eventId])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function apply() {
    setApplying(true)
    setError('')
    setProfileIncomplete(false)
    try {
      const response = await api.post(`/events/${eventId}/apply`)
      setApplication(response.data.application)
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t submit your application.'))
      setProfileIncomplete(requestError?.response?.data?.error?.code === 'PROFILE_INCOMPLETE')
    } finally {
      setApplying(false)
    }
  }

  if (status === 'loading') return <Spinner label="Loading event" />
  if (status === 'error') return <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-900"><p role="alert">{error}</p><button onClick={load} className="mt-3 min-h-11 font-bold underline">Try again</button></div>
  const open = event.filledCount < event.headcount

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/events" className="inline-flex min-h-11 items-center text-sm font-bold text-crewup">← All events</Link>
      <Card className="mt-3 p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge status={application?.status || (open ? 'open' : 'full')}>{application ? application.status : open ? 'Spots open' : 'Full'}</Badge>
          <span className="text-sm font-semibold text-slate-500">{new Date(event.date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
        </div>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">{event.title}</h1>
        <p className="mt-3 text-lg font-semibold text-crewup">{event.roleName}</p>
        <p className="mt-5 whitespace-pre-wrap leading-7 text-slate-700">{event.description}</p>
        <div className="mt-7 grid gap-4 border-y border-slate-200 py-5 sm:grid-cols-2">
          <div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Location</p><p className="mt-1 font-semibold text-slate-900">{event.venue}, {event.city}</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Open spots</p><p className="mt-1 font-semibold text-slate-900">{Math.max(0, event.headcount - event.filledCount)} of {event.headcount}</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Pay</p><p className="mt-1 font-semibold text-slate-900">{event.pay ? `₹${event.pay}` : 'Volunteer'}</p></div>
          {event.perks?.length > 0 && <div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Perks</p><p className="mt-1 font-semibold text-slate-900">{event.perks.join(' · ')}</p></div>}
        </div>

        {error && <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert"><p>{error}</p>{profileIncomplete && <Link className="mt-2 inline-flex min-h-11 items-center font-bold text-crewup underline" to="/profile">Complete your profile to apply</Link>}</div>}
        <div className="mt-6">
          {application
            ? <p className="rounded-lg bg-green-50 p-4 text-sm font-semibold text-green-900">You’ve applied. Check My applications for updates.</p>
            : <Button className="w-full sm:w-auto" onClick={apply} disabled={!open || applying}>{applying ? 'Applying…' : open ? 'Apply for this event' : 'Event is full'}</Button>}
        </div>
      </Card>
    </div>
  )
}
