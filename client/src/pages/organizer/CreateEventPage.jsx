import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { getApiError } from '../../api/client'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Input from '../../components/Input'
import Textarea from '../../components/Textarea'

const initialValues = { title: '', description: '', city: '', venue: '', date: '', roleName: '', headcount: '1', pay: '0', perks: '' }
const cities = ['Mumbai', 'Delhi', 'Bengaluru', 'Chennai']

export default function CreateEventPage() {
  const navigate = useNavigate()
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setFormError('')
  }

  async function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    for (const field of ['title', 'description', 'city', 'venue', 'date', 'roleName']) {
      if (!values[field].trim()) nextErrors[field] = 'This field is required.'
    }
    if (!Number.isInteger(Number(values.headcount)) || Number(values.headcount) < 1) nextErrors.headcount = 'Enter at least one position.'
    if (!Number.isFinite(Number(values.pay)) || Number(values.pay) < 0) nextErrors.pay = 'Enter a non-negative amount.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    setFormError('')
    try {
      const response = await api.post('/events', {
        title: values.title.trim(),
        description: values.description.trim(),
        city: values.city.trim(),
        venue: values.venue.trim(),
        date: new Date(values.date).toISOString(),
        roleName: values.roleName.trim(),
        headcount: Number(values.headcount),
        pay: Number(values.pay),
        perks: values.perks.split(',').map((perk) => perk.trim()).filter(Boolean),
      })
      navigate(`/organizer/events/${response.data.event._id}/applicants`)
    } catch (requestError) {
      setFormError(getApiError(requestError, 'We couldn’t create this event.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-crewup">Bring people together</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">Create an event</h1>
      <p className="mt-2 text-slate-600">Share the details volunteers need to show up ready.</p>
      <Card className="mt-6 p-5 sm:p-7">
        <form className="grid gap-5 sm:grid-cols-2" onSubmit={submit} noValidate>
          <Input id="title" label="Event title" value={values.title} onChange={(event) => update('title', event.target.value)} error={errors.title} maxLength={120} />
          <Input id="roleName" label="Volunteer role" value={values.roleName} onChange={(event) => update('roleName', event.target.value)} error={errors.roleName} maxLength={120} />
          <div className="sm:col-span-2"><Textarea id="description" label="Description" rows={4} value={values.description} onChange={(event) => update('description', event.target.value)} error={errors.description} maxLength={5000} /></div>
          <div className="grid gap-1.5"><label htmlFor="city" className="text-sm font-semibold text-slate-700">City</label><select id="city" value={values.city} onChange={(event) => update('city', event.target.value)} className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base ${errors.city ? 'border-red-500' : 'border-slate-300'}`}><option value="">Choose a city</option>{cities.map((city) => <option key={city} value={city}>{city}</option>)}</select>{errors.city && <p className="text-sm text-red-700">{errors.city}</p>}</div>
          <Input id="venue" label="Venue" value={values.venue} onChange={(event) => update('venue', event.target.value)} error={errors.venue} maxLength={200} />
          <Input id="date" label="Date and time" type="datetime-local" value={values.date} onChange={(event) => update('date', event.target.value)} error={errors.date} />
          <Input id="headcount" label="Number of positions" type="number" min="1" step="1" value={values.headcount} onChange={(event) => update('headcount', event.target.value)} error={errors.headcount} />
          <Input id="pay" label="Pay per volunteer (₹)" type="number" min="0" step="0.01" value={values.pay} onChange={(event) => update('pay', event.target.value)} error={errors.pay} />
          <Input id="perks" label="Perks (comma separated)" value={values.perks} onChange={(event) => update('perks', event.target.value)} placeholder="Lunch, travel support" />
          {formError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800 sm:col-span-2" role="alert">{formError}</p>}
          <div className="pt-1 sm:col-span-2"><Button type="submit" disabled={saving} className="w-full sm:w-auto">{saving ? 'Creating event…' : 'Create event'}</Button></div>
        </form>
      </Card>
    </div>
  )
}
