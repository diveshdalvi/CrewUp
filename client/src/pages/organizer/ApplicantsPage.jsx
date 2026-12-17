import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { getApiError } from '../../api/client'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import Spinner from '../../components/Spinner'

function DecisionButtons({ application, deciding, onDecision }) {
  if (application.status !== 'applied') return <Badge status={application.status} />
  return <div className="flex flex-wrap gap-2"><Button variant="accent" disabled={deciding} onClick={() => onDecision(application, 'accepted')}>{deciding ? 'Saving…' : 'Accept'}</Button><Button variant="secondary" disabled={deciding} onClick={() => onDecision(application, 'rejected')}>Reject</Button></div>
}

export default function ApplicantsPage() {
  const { eventId } = useParams()
  const [event, setEvent] = useState(null)
  const [applications, setApplications] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [decidingId, setDecidingId] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const [eventResponse, applicationsResponse] = await Promise.all([
        api.get(`/events/${eventId}`),
        api.get(`/events/${eventId}/applications`),
      ])
      setEvent(eventResponse.data.event)
      setApplications(applicationsResponse.data.applications)
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load applicants.'))
      setStatus('error')
    }
  }, [eventId])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function decide(application, decision) {
    setDecidingId(application._id)
    setError('')
    try {
      const response = await api.patch(`/applications/${application._id}`, { status: decision })
      setApplications((current) => current.map((item) => item._id === application._id ? response.data.application : item))
      if (decision === 'accepted') setEvent((current) => ({ ...current, filledCount: current.filledCount + 1 }))
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t update this application.'))
    } finally {
      setDecidingId('')
    }
  }

  return (
    <div>
      <Link to="/organizer/events" className="inline-flex min-h-11 items-center text-sm font-bold text-crewup">← My events</Link>
      {status === 'loading' && <Spinner label="Loading applicants" />}
      {status === 'error' && <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-5 text-red-900"><p role="alert">{error}</p><button onClick={load} className="mt-3 min-h-11 font-bold underline">Try again</button></div>}
      {status === 'ready' && (
        <>
          <div className="mb-6 mt-3">
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-crewup">Applicant review</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">{event.title}</h1>
            <p className="mt-2 text-slate-600">{event.filledCount} of {event.headcount} positions filled · {applications.length} applicant{applications.length === 1 ? '' : 's'}</p>
          </div>
          {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
          {applications.length === 0 && <EmptyState title="No applicants yet" description="When volunteers apply, you can review them here." />}
          {applications.length > 0 && (
            <>
              <div className="grid gap-3 md:hidden">{applications.map((application) => (
                <Card key={application._id} className="p-4">
                  <div className="flex items-start justify-between gap-3"><div><h2 className="font-bold text-slate-950">{application.volunteerId?.name || 'Volunteer'}</h2><p className="mt-1 break-all text-sm text-slate-600">{application.volunteerId?.email}</p></div><Badge status={application.status} /></div>
                  <p className="mt-3 text-xs text-slate-500">Applied {new Date(application.createdAt).toLocaleDateString()}</p>
                  {application.checkInCode && <p className="mt-3 font-mono text-sm font-semibold">Check-in code: {application.checkInCode}</p>}
                  <div className="mt-4"><DecisionButtons application={application} deciding={decidingId === application._id} onDecision={decide} /></div>
                </Card>
              ))}</div>
              <div className="hidden overflow-hidden rounded-lg border border-slate-200 bg-white md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600"><tr><th className="px-5 py-3">Volunteer</th><th className="px-5 py-3">Applied</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Review</th></tr></thead>
                  <tbody className="divide-y divide-slate-200">{applications.map((application) => (
                    <tr key={application._id}>
                      <td className="px-5 py-4"><p className="font-bold text-slate-950">{application.volunteerId?.name || 'Volunteer'}</p><p className="mt-1 text-slate-500">{application.volunteerId?.email}</p>{application.checkInCode && <p className="mt-1 font-mono text-xs">Code: {application.checkInCode}</p>}</td>
                      <td className="px-5 py-4 text-slate-600">{new Date(application.createdAt).toLocaleDateString()}</td>
                      <td className="px-5 py-4"><Badge status={application.status} /></td>
                      <td className="px-5 py-4"><DecisionButtons application={application} deciding={decidingId === application._id} onDecision={decide} /></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
