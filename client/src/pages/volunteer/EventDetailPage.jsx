import { useCallback, useEffect, useState } from 'react'
import { AlertDialog } from '@heroui/react'
import { ArrowLeft, CalendarDays, CheckCircle2, MapPin, ShieldCheck, UsersRound } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import api, { getApiError } from '../../api/client'
import Badge from '../../components/Badge'
import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import Card from '../../components/Card'
import ErrorState from '../../components/ErrorState'
import PageSeo from '../../components/PageSeo'
import PayBadge from '../../components/PayBadge'
import PageSkeleton from '../../components/PageSkeleton'
import useAuth from '../../auth/useAuth'
import { formatEventDate } from '../../components/event-date'

export default function EventDetailPage() {
  const { eventId } = useParams()
  const { user, status: authStatus } = useAuth()
  const [event, setEvent] = useState(null)
  const [application, setApplication] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [applying, setApplying] = useState(false)
  const [profileIncomplete, setProfileIncomplete] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const eventResponse = await api.get(`/events/${eventId}`)
      setEvent({ ...eventResponse.data.event, fetchedAt: Date.now() })
      if (user?.role === 'volunteer' && user.onboardingCompleted) {
        const applicationsResponse = await api.get('/me/applications')
        setApplication(applicationsResponse.data.applications.find((item) => item.eventId?._id === eventId) || null)
      } else setApplication(null)
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load this event.'))
      setStatus('error')
    }
  }, [eventId, user])

  useEffect(() => { if (authStatus !== 'loading') void Promise.resolve().then(load) }, [authStatus, load])

  async function apply() {
    if (!user) return
    setApplying(true)
    setError('')
    setProfileIncomplete(false)
    try {
      const response = await api.post(`/events/${eventId}/apply`)
      setApplication(response.data.application)
      setConfirmOpen(false)
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t submit your application.'))
      setProfileIncomplete(requestError?.response?.data?.error?.code === 'PROFILE_INCOMPLETE')
    } finally { setApplying(false) }
  }

  if (status === 'loading') return <div className="mx-auto max-w-4xl px-4 py-10"><PageSkeleton label="Loading event" /></div>
  if (status === 'error') return <div className="mx-auto max-w-3xl px-4 py-10"><ErrorState title="Couldn’t load this event" message={error} onRetry={load} /></div>

  const openSpots = Math.max(0, event.headcount - event.filledCount)
  const isOpen = openSpots > 0 && Date.parse(event.date) > event.fetchedAt
  const applyLabel = application?.status === 'accepted' ? 'Accepted' : application?.status === 'rejected' ? 'Rejected' : application ? 'Applied' : !isOpen ? 'Closed' : !user ? 'Log in to apply' : user.role !== 'volunteer' ? 'Volunteer account required' : !user.onboardingCompleted ? 'Complete profile' : 'Apply'

  return <article className="mx-auto max-w-5xl px-4 pb-28 pt-8 sm:px-6 sm:pb-10 lg:px-8"><PageSeo title={event.title} description={`${event.roleName} in ${event.city}. Review the schedule, location, pay, and perks.`} /><Link to="/events" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-crewup"><ArrowLeft size={17} /> All events</Link>
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"><div className="relative flex min-h-44 items-end overflow-hidden bg-gradient-to-br from-indigo-800 via-indigo-600 to-amber-400 p-6 sm:min-h-64 sm:p-9"><div aria-hidden="true" className="absolute -right-10 -top-16 size-72 rounded-full border-[32px] border-white/10" /><div className="relative"><Badge status={isOpen ? 'open' : 'full'}>{isOpen ? 'Spots open' : 'Closed'}</Badge><h1 className="mt-4 max-w-3xl text-3xl font-bold text-white sm:text-5xl">{event.title}</h1><p className="mt-3 text-lg font-semibold text-white/90">{event.roleName}</p></div></div>
      <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:p-10"><div><div className="flex flex-wrap items-center gap-2"><PayBadge pay={event.pay} />{event.perks?.map((perk) => <span key={perk} className="rounded-full bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-100">{perk}</span>)}</div><p className="mt-6 whitespace-pre-wrap text-base leading-7 text-slate-700 dark:text-slate-200">{event.description}</p><section className="mt-8" aria-labelledby="role-heading"><h2 id="role-heading" className="text-xl font-bold">Role and availability</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><Card className="flex gap-3 p-4"><UsersRound className="mt-1 shrink-0 text-crewup" size={19} /><div><p className="text-sm text-slate-500">Spots left</p><p className="mt-1 font-semibold">{openSpots} of {event.headcount}</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" role="progressbar" aria-label="Positions filled" aria-valuemin="0" aria-valuemax={event.headcount} aria-valuenow={event.filledCount}><div className="h-full rounded-full bg-crewup" style={{ width: `${Math.min(100, event.headcount ? event.filledCount / event.headcount * 100 : 0)}%` }} /></div></div></Card><Card className="flex gap-3 p-4"><CalendarDays className="mt-1 shrink-0 text-crewup" size={19} /><div><p className="text-sm text-slate-500">Date and time</p><p className="mt-1 font-semibold">{formatEventDate(event.date)}</p></div></Card><Card className="flex gap-3 p-4 sm:col-span-2"><MapPin className="mt-1 shrink-0 text-crewup" size={19} /><div><p className="text-sm text-slate-500">Venue</p><p className="mt-1 font-semibold">{event.venue}, {event.city}</p></div></Card></div></section><section className="mt-8" aria-labelledby="expectations-heading"><h2 id="expectations-heading" className="text-xl font-bold">What to expect</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">This listing includes the role and event details provided by its organizer. Review them before applying.</p></section></div>
        <aside className="lg:sticky lg:top-24 lg:self-start"><Card className="p-5"><p className="text-sm text-slate-500">Organizer</p><div className="mt-2 flex items-center gap-3"><Avatar name={event.organizer?.displayName || 'Organizer not available'} src={event.organizer?.photo} size="sm" /><p className="font-semibold">{event.organizer?.displayName ? `Organized by ${event.organizer.displayName}` : 'Organizer not available'}</p></div><p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">Keep communication and event arrangements on the listing details you can review.</p><div className="mt-5 flex gap-2 rounded-lg bg-indigo-50 p-3 text-sm leading-5 text-indigo-950 dark:bg-indigo-950 dark:text-indigo-100"><ShieldCheck size={18} className="mt-0.5 shrink-0" /><span>Volunteers must be 18 or older. Check the event details before applying.</span></div>{application && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-900 dark:bg-green-950 dark:text-green-100" role="status">{application.status === 'accepted' ? 'You’re accepted for this event.' : application.status === 'rejected' ? 'This application was not accepted.' : `Application status: ${application.status === 'noShow' ? 'No-show' : application.status}.`}</p>}<div className="mt-5 hidden lg:block"><ApplyAction label={applyLabel} isOpen={isOpen} application={application} user={user} applying={applying} openConfirm={() => setConfirmOpen(true)} /></div></Card></aside>
      </div></div>
    {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-900 dark:bg-red-950 dark:text-red-100" role="alert">{error}{profileIncomplete && <> <Link className="font-semibold underline" to="/profile">Complete your profile</Link></>}</p>}
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur dark:border-slate-700 dark:bg-slate-950/95 lg:hidden"><div className="mx-auto flex max-w-xl items-center gap-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{event.pay > 0 ? `₹${event.pay}` : 'Free'}</p><p className="truncate text-xs text-slate-500">{openSpots} spots left</p></div><ApplyAction label={applyLabel} isOpen={isOpen} application={application} user={user} applying={applying} openConfirm={() => setConfirmOpen(true)} /></div></div>
    <AlertDialog><AlertDialog.Backdrop isOpen={confirmOpen} isDismissable onOpenChange={setConfirmOpen}><AlertDialog.Container placement="center" size="sm"><AlertDialog.Dialog aria-labelledby="apply-confirm-title"><AlertDialog.Header><AlertDialog.Icon status="accent"><CheckCircle2 size={22} /></AlertDialog.Icon><AlertDialog.Heading id="apply-confirm-title">Apply for this role?</AlertDialog.Heading></AlertDialog.Header><AlertDialog.Body><p>Confirm your application for <strong>{event.title}</strong>. You can review its details before continuing.</p></AlertDialog.Body><AlertDialog.Footer><Button variant="secondary" slot="close">Review details</Button><Button onClick={apply} disabled={applying}>{applying ? 'Applying…' : 'Confirm application'}</Button></AlertDialog.Footer></AlertDialog.Dialog></AlertDialog.Container></AlertDialog.Backdrop></AlertDialog>
  </article>
}

function ApplyAction({ label, isOpen, application, user, applying, openConfirm }) {
  if (application) return <p className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-green-50 px-4 text-sm font-semibold text-green-900 dark:bg-green-950 dark:text-green-100"><CheckCircle2 size={17} />{label}</p>
  if (!isOpen) return <Button disabled className="w-full">{label}</Button>
  if (!user) return <Link to="/login" className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white">{label}</Link>
  if (user.role !== 'volunteer') return <Link to="/register" className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white">Volunteer account required</Link>
  if (!user.onboardingCompleted) return <Link to="/onboarding" className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white">Complete profile</Link>
  return <Button className="w-full" disabled={applying} onClick={openConfirm}>{label}</Button>
}
