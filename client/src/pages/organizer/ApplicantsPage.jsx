import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Drawer } from '@heroui/react'
import api, { getApiError } from '../../api/client'
import Avatar from '../../components/Avatar'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import Input from '../../components/Input'
import PageSkeleton from '../../components/PageSkeleton'

const statusOptions = ['all', 'applied', 'accepted', 'rejected', 'attended', 'noShow']

function ApplicantSummary({ application, decidingId, onDecision, onDetails }) {
  const name = application.volunteerId?.name || 'Volunteer'
  const trustScore = application.volunteerId?.trustScore
  const pending = application.status === 'applied'
  const full = Number(application.eventFilledCount) >= Number(application.eventHeadcount)
  return <Card className="p-4">
    <div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><Avatar name={name} src={application.volunteerId?.profilePhotoUrl} /><div className="min-w-0"><h2 className="truncate font-bold">{name}</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{trustScore === undefined ? 'Trust score unavailable' : `Trust score ${trustScore}/100`}</p></div></div><Badge status={application.status} /></div>
    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Applied {application.createdAt ? new Date(application.createdAt).toLocaleDateString('en-IN') : 'date unavailable'}</p>
    {application.checkInCode && <p className="mt-2 font-mono text-sm font-semibold">Check-in code: {application.checkInCode}</p>}
    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Age, city, skills, photo, and bio are not included in the current applicant API response.</p>
    <button type="button" onClick={() => onDetails(application)} className="mt-3 min-h-11 text-sm font-semibold text-crewup underline">View available details</button>
    {pending && <div className="mt-3 flex flex-wrap gap-2"><Button disabled={decidingId === application._id || full} onPress={() => onDecision(application, 'accepted')}>{decidingId === application._id ? 'Saving…' : 'Accept'}</Button><Button variant="danger" disabled={decidingId === application._id} onPress={() => onDecision(application, 'rejected')}>Reject</Button></div>}
    {pending && full && <p className="mt-2 text-sm text-amber-800 dark:text-amber-200">Accept is disabled because all {application.eventHeadcount} positions are filled.</p>}
  </Card>
}

export default function ApplicantsPage() {
  const { eventId } = useParams()
  const [event, setEvent] = useState(null)
  const [applications, setApplications] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [decidingId, setDecidingId] = useState('')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  const load = useCallback(async () => {
    setStatus('loading'); setError('')
    try {
      const [eventResponse, applicationsResponse] = await Promise.all([api.get(`/events/${eventId}`), api.get(`/events/${eventId}/applications`)])
      setEvent(eventResponse.data.event)
      setApplications(applicationsResponse.data.applications || [])
      setStatus('ready')
    } catch (requestError) { setError(getApiError(requestError, 'We couldn’t load applicants.')); setStatus('error') }
  }, [eventId])
  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const filtered = useMemo(() => applications.filter((application) => {
    const matchesStatus = filter === 'all' || application.status === filter
    const name = application.volunteerId?.name || 'Volunteer'
    return matchesStatus && name.toLowerCase().includes(query.trim().toLowerCase())
  }), [applications, filter, query])

  async function decide(application, decision) {
    if (decision === 'rejected' && !window.confirm(`Reject ${application.volunteerId?.name || 'this application'}?`)) return
    setDecidingId(application._id); setError('')
    try {
      const response = await api.patch(`/applications/${application._id}`, { status: decision })
      setApplications((current) => current.map((item) => item._id === application._id ? { ...item, ...response.data.application, volunteerId: item.volunteerId } : item))
      if (decision === 'accepted') setEvent((current) => ({ ...current, filledCount: current.filledCount + 1 }))
    } catch (requestError) { setError(getApiError(requestError, 'We couldn’t update this application.')) }
    finally { setDecidingId('') }
  }

  const rows = filtered.map((application) => ({ ...application, eventHeadcount: event?.headcount, eventFilledCount: event?.filledCount }))
  const selectedScore = selected?.volunteerId?.trustScore
  return <div className="mx-auto max-w-6xl">
    <Link to="/org/events" className="inline-flex min-h-11 items-center text-sm font-semibold text-crewup">← Events</Link>
    {status === 'loading' && <PageSkeleton label="Loading applicants" />}
    {status === 'error' && <ErrorState className="mt-4" title="Couldn’t load applicants" message={error} onRetry={load} />}
    {status === 'ready' && <>
      <div className="mb-6 mt-3"><p className="text-sm font-semibold text-crewup">Applicant review</p><h1 className="mt-2 text-3xl font-bold tracking-tight">{event.title}</h1><p className="mt-2 text-slate-600 dark:text-slate-300">{event.filledCount} of {event.headcount} positions filled · {applications.length} applicant{applications.length === 1 ? '' : 's'}</p></div>
      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-100" role="alert">{error}</p>}
      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]"><Input id="applicant-search" label="Search by name" value={query} onChange={(change) => setQuery(change.target.value)} placeholder="Volunteer name" /><div className="grid gap-1.5"><label htmlFor="applicant-status" className="text-sm font-semibold">Status</label><select id="applicant-status" value={filter} onChange={(change) => setFilter(change.target.value)} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">{statusOptions.map((value) => <option key={value} value={value}>{value === 'all' ? 'All statuses' : value === 'noShow' ? 'No-show' : value[0].toUpperCase() + value.slice(1)}</option>)}</select></div></div>
      {applications.length === 0 ? <EmptyState title="No applicants yet" description="When volunteers apply, you can review them here." /> : filtered.length === 0 ? <EmptyState title="No matching applicants" description="Try another name or status filter." /> : <div className="grid gap-3 md:hidden">{rows.map((application) => <ApplicantSummary key={application._id} application={application} decidingId={decidingId} onDecision={decide} onDetails={setSelected} />)}</div>}
      {filtered.length > 0 && <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:block"><div className="overflow-x-auto"><table className="w-full min-w-[740px] text-left text-sm"><thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300"><tr><th className="px-5 py-3">Volunteer</th><th className="px-5 py-3">Trust score</th><th className="px-5 py-3">Applied</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Review</th></tr></thead><tbody className="divide-y divide-slate-200 dark:divide-slate-800">{rows.map((application) => <tr key={application._id}><td className="px-5 py-4"><div className="flex items-center gap-3"><Avatar name={application.volunteerId?.name || 'Volunteer'} src={application.volunteerId?.profilePhotoUrl} /><div><p className="font-bold">{application.volunteerId?.name || 'Volunteer'}</p><button type="button" className="mt-1 text-left text-xs font-semibold text-crewup underline" onClick={() => setSelected(application)}>Available details</button></div></div></td><td className="px-5 py-4">{application.volunteerId?.trustScore ?? 'Unavailable'}</td><td className="px-5 py-4">{application.createdAt ? new Date(application.createdAt).toLocaleDateString('en-IN') : 'Unavailable'}</td><td className="px-5 py-4"><Badge status={application.status} /></td><td className="px-5 py-4">{application.status === 'applied' ? <div className="flex gap-2"><Button disabled={decidingId === application._id || event.filledCount >= event.headcount} onPress={() => decide(application, 'accepted')}>Accept</Button><Button variant="danger" disabled={decidingId === application._id} onPress={() => decide(application, 'rejected')}>Reject</Button></div> : '—'}</td></tr>)}</tbody></table></div></div>}
      <Drawer><Drawer.Backdrop isOpen={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null) }}><Drawer.Content placement="right" className="items-end sm:items-center sm:p-4"><Drawer.Dialog aria-labelledby="applicant-details-title" className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 dark:bg-slate-900 sm:rounded-2xl"><Drawer.Header className="flex items-start justify-between gap-3 p-0"><div className="flex items-center gap-3"><Avatar name={selected?.volunteerId?.name || 'Volunteer'} /><div><Drawer.Heading id="applicant-details-title" className="text-lg font-bold">{selected?.volunteerId?.name || 'Applicant details'}</Drawer.Heading><p className="text-sm text-slate-600 dark:text-slate-300">Applicant details provided by the current API</p></div></div><button type="button" aria-label="Close applicant details" onClick={() => setSelected(null)} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">×</button></Drawer.Header><Drawer.Body className="p-0"><dl className="mt-6 grid gap-4 rounded-lg bg-slate-50 p-4 dark:bg-slate-800"><div><dt className="text-sm font-semibold text-slate-600 dark:text-slate-300">Trust score</dt><dd className="mt-1 font-semibold">{selectedScore === undefined ? 'Unavailable' : `${selectedScore} / 100`}</dd></div><div><dt className="text-sm font-semibold text-slate-600 dark:text-slate-300">Application status</dt><dd className="mt-1"><Badge status={selected?.status} /></dd></div><div><dt className="text-sm font-semibold text-slate-600 dark:text-slate-300">Profile details</dt><dd className="mt-1 text-sm">Age, city, skills, photo, bio, and score history are not included in the applicant endpoint response.</dd></div></dl></Drawer.Body></Drawer.Dialog></Drawer.Content></Drawer.Backdrop></Drawer>
    </>}
  </div>
}
