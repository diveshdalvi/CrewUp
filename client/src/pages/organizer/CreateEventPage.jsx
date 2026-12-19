import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import api, { getApiError } from '../../api/client'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EventCard from '../../components/EventCard'
import ErrorState from '../../components/ErrorState'
import Input from '../../components/Input'
import PageSkeleton from '../../components/PageSkeleton'
import Textarea from '../../components/Textarea'

const emptyValues = { title: '', description: '', city: '', venue: '', date: '', roleName: '', headcount: '1', pay: '0', perks: '' }
const cities = ['Mumbai', 'Delhi', 'Bengaluru', 'Chennai']
const steps = ['Basics', 'When and where', 'Role and pay', 'Review']
const eventSchema = z.object({
  title: z.string().trim().min(1, 'Enter an event title.').max(120),
  description: z.string().trim().min(1, 'Enter an event description.').max(5000),
  city: z.enum(cities),
  venue: z.string().trim().min(1, 'Enter a venue.').max(200),
  date: z.string().min(1, 'Choose a date and time.').refine((value) => new Date(value) > new Date(), 'Choose a future date and time.'),
  roleName: z.string().trim().min(1, 'Enter the volunteer role.').max(120),
  headcount: z.string().regex(/^\d+$/, 'Enter a whole number of positions.').transform(Number).pipe(z.number().int().min(1).max(100000)),
  pay: z.string().regex(/^\d+(\.\d+)?$/, 'Enter a non-negative amount.').transform(Number).pipe(z.number().min(0)),
  perks: z.string().transform((value) => value.split(',').map((perk) => perk.trim()).filter(Boolean)).pipe(z.array(z.string().min(1).max(120)).max(20)),
})

function toLocalDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export default function CreateEventPage() {
  const { eventId } = useParams()
  const editing = Boolean(eventId)
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(editing)
  const [loadError, setLoadError] = useState('')
  const { register, handleSubmit, watch, reset, trigger, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(eventSchema), defaultValues: emptyValues, mode: 'onBlur' })
  const values = watch()

  const loadEvent = useCallback(async () => {
    if (!eventId) return
    try {
      const { data } = await api.get(`/events/${eventId}`)
      const event = data.event
      reset({ title: event.title || '', description: event.description || '', city: event.city || '', venue: event.venue || '', date: toLocalDateTime(event.date), roleName: event.roleName || '', headcount: String(event.headcount ?? 1), pay: String(event.pay ?? 0), perks: (event.perks || []).join(', ') })
    } catch (requestError) { setLoadError(getApiError(requestError, 'We couldn’t load this event.')) }
    finally { setLoading(false) }
  }, [eventId, reset])
  useEffect(() => { void loadEvent() }, [loadEvent])

  const stepFields = [['title', 'description'], ['city', 'venue', 'date'], ['roleName', 'headcount', 'pay', 'perks']]
  async function nextStep() {
    if (await trigger(stepFields[step], { shouldFocus: true })) setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  async function submit(formValues) {
    setFormError('')
    const payload = {
      title: formValues.title.trim(), description: formValues.description.trim(), city: formValues.city,
      venue: formValues.venue.trim(), date: new Date(formValues.date).toISOString(), roleName: formValues.roleName.trim(),
      headcount: formValues.headcount, pay: formValues.pay, perks: formValues.perks,
    }
    try {
      const response = editing ? await api.patch(`/events/${eventId}`, payload) : await api.post('/events', payload)
      navigate(`/org/events/${response.data.event._id}/applicants`)
    } catch (requestError) { setFormError(getApiError(requestError, `We couldn’t ${editing ? 'save' : 'create'} this event.`)) }
  }

  const preview = useMemo(() => ({ ...values, _id: eventId || 'preview', date: values.date ? new Date(values.date).toISOString() : '', filledCount: 0, headcount: Number(values.headcount) || 1, pay: Number(values.pay) || 0, perks: values.perks.split(',').map((perk) => perk.trim()).filter(Boolean) }), [values, eventId])

  if (loading) return <PageSkeleton label="Loading event" />
  if (loadError) return <div className="mx-auto max-w-6xl"><ErrorState title="Couldn’t load this event" message={loadError} onRetry={loadEvent} /></div>

  return <div className="mx-auto max-w-6xl">
    <Link to="/org/events" className="inline-flex min-h-11 items-center text-sm font-semibold text-crewup">← Events</Link>
    <div className="mb-6 mt-2"><p className="text-sm font-semibold text-crewup">{editing ? 'Update event details' : 'Bring people together'}</p><h1 className="mt-2 text-3xl font-bold tracking-tight">{editing ? 'Edit event' : 'Create an event'}</h1><p className="mt-2 text-slate-600 dark:text-slate-300">Share the details volunteers need to show up ready.</p></div>
    <ol aria-label="Event form steps" className="mb-6 grid grid-cols-4 gap-2">{steps.map((label, index) => <li key={label}><button type="button" onClick={() => index < step && setStep(index)} aria-current={step === index ? 'step' : undefined} className={`min-h-11 w-full border-b-2 px-1 text-left text-xs font-semibold sm:text-sm ${step === index ? 'border-indigo-700 text-crewup' : index < step ? 'border-green-600 text-slate-700 dark:text-slate-200' : 'border-slate-300 text-slate-500 dark:border-slate-700'}`}><span className="mr-1">{index + 1}.</span>{label}</button></li>)}</ol>
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="p-5 sm:p-7"><form onSubmit={handleSubmit(submit)} noValidate>
        {step === 0 && <section aria-labelledby="basics-heading"><h2 id="basics-heading" className="mb-5 text-xl font-bold">Event basics</h2><div className="grid gap-5"><Input id="title" label="Event title" {...register('title')} error={errors.title?.message} maxLength={120} /><Textarea id="description" label="Description" rows={5} {...register('description')} error={errors.description?.message} maxLength={5000} /><p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">Category is not supported by the current event API, so no category value will be saved.</p></div></section>}
        {step === 1 && <section aria-labelledby="location-heading"><h2 id="location-heading" className="mb-5 text-xl font-bold">When and where</h2><div className="grid gap-5 sm:grid-cols-2"><div className="grid gap-1.5"><label htmlFor="city" className="text-sm font-semibold">City</label><select id="city" aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? 'city-error' : undefined} {...register('city')} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base dark:border-slate-700 dark:bg-slate-900"><option value="">Choose a city</option>{cities.map((city) => <option key={city}>{city}</option>)}</select>{errors.city && <p id="city-error" className="text-sm text-red-700">{errors.city.message}</p>}</div><Input id="venue" label="Venue" {...register('venue')} error={errors.venue?.message} maxLength={200} /><Input id="date" label="Date and time" type="datetime-local" {...register('date')} error={errors.date?.message} /></div></section>}
        {step === 2 && <section aria-labelledby="role-heading"><h2 id="role-heading" className="mb-5 text-xl font-bold">Role and pay</h2><div className="grid gap-5 sm:grid-cols-2"><Input id="roleName" label="Volunteer role" {...register('roleName')} error={errors.roleName?.message} maxLength={120} /><Input id="headcount" label="Number of positions" type="number" min="1" step="1" {...register('headcount')} error={errors.headcount?.message} /><Input id="pay" label="Pay per volunteer (₹; 0 means free)" type="number" min="0" step="0.01" {...register('pay')} error={errors.pay?.message} /><Input id="perks" label="Perks (comma separated)" {...register('perks')} error={errors.perks?.message} placeholder="Lunch, travel support" /></div></section>}
        {step === 3 && <section aria-labelledby="review-heading"><h2 id="review-heading" className="mb-2 text-xl font-bold">Review your event</h2><p className="mb-5 text-sm text-slate-600 dark:text-slate-300">Check the details before you {editing ? 'save' : 'publish'}.</p><dl className="grid gap-3 rounded-lg bg-slate-50 p-4 text-sm dark:bg-slate-800">{[['Title', values.title], ['Description', values.description], ['Date', values.date ? new Date(values.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'], ['City and venue', `${values.city || '—'} · ${values.venue || '—'}`], ['Role', values.roleName || '—'], ['Spots', values.headcount], ['Pay', Number(values.pay) ? `₹${Number(values.pay).toLocaleString('en-IN')}` : 'Free'], ['Perks', values.perks || '—']].map(([label, value]) => <div key={label}><dt className="font-semibold text-slate-600 dark:text-slate-300">{label}</dt><dd className="mt-1 break-words">{value}</dd></div>)}</dl></section>}
        {formError && <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-100" role="alert">{formError}</p>}
        <div className="mt-7 flex flex-wrap justify-between gap-3"><Button type="button" variant="secondary" disabled={step === 0 || isSubmitting} onPress={() => setStep((current) => current - 1)}>Back</Button>{step < steps.length - 1 ? <Button type="button" onPress={nextStep}>Continue</Button> : <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : editing ? 'Save event' : 'Create event'}</Button>}</div>
      </form></Card>
      <aside className="hidden lg:block"><h2 className="mb-3 text-sm font-bold text-slate-600 dark:text-slate-300">Live preview</h2>{values.title && values.date && values.city ? <EventCard event={preview} /> : <Card className="p-5"><p className="text-sm text-slate-600 dark:text-slate-300">Add an event title, date, and city to preview the listing.</p></Card>}</aside>
    </div>
  </div>
}
