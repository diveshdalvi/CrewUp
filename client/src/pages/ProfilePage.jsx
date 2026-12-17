import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Camera } from 'lucide-react'
import api, { getApiError } from '../api/client'
import useAuth from '../auth/useAuth'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'
import Spinner from '../components/Spinner'
import Textarea from '../components/Textarea'

const fieldLabels = {
  name: 'Full name',
  mobile: 'Indian mobile number',
  city: 'City',
  gender: 'Gender',
  dateOfBirth: 'Date of birth',
  termsAcceptedAt: 'Terms acceptance',
  privacyAcceptedAt: 'Privacy acceptance',
}

function dateValue(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : ''
}

export default function ProfilePage() {
  const { user, uploadProfilePhoto } = useAuth()
  const [profile, setProfile] = useState(null)
  const [completion, setCompletion] = useState(0)
  const [missingFields, setMissingFields] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [photoError, setPhotoError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const response = await api.get('/me/profile')
      setProfile(response.data.profile)
      setCompletion(response.data.profileCompletion)
      setMissingFields(response.data.missingFields)
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load your profile.'))
      setStatus('error')
    }
  }, [])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  function update(field, value) {
    setProfile((current) => ({ ...current, [field]: value }))
    setError('')
  }

  function selectPhoto(event) {
    const file = event.target.files?.[0] || null
    if (file && !['image/jpeg', 'image/png'].includes(file.type)) {
      setPhotoError('Choose a JPG or PNG image.')
      return
    }
    if (file && file.size > 2 * 1024 * 1024) {
      setPhotoError('Choose an image no larger than 2 MB.')
      return
    }
    setPhoto(file)
    setPhotoError('')
  }

  async function save(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!profile.name?.trim() || profile.name.trim().length < 2) nextErrors.name = 'Enter your full name.'
    if (!/^[6-9]\d{9}$/.test(profile.mobile || '')) nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number.'
    if (!profile.city?.trim()) nextErrors.city = 'Enter your city.'
    if (user.role === 'volunteer' && !profile.gender) nextErrors.gender = 'Choose a gender option.'
    if (user.role === 'volunteer' && !profile.dateOfBirth) nextErrors.dateOfBirth = 'Enter your date of birth.'
    if ((profile.bio || '').trim().split(/\s+/).filter(Boolean).length > 100) nextErrors.bio = 'Bio must be 100 words or fewer.'
    if ((profile.skills || []).length > 20 || (profile.skills || []).some((skill) => skill.length > 40)) nextErrors.skills = 'Enter up to 20 skills, each 40 characters or fewer.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setSaving(true)
    setError('')
    try {
      if (photo) {
        await uploadProfilePhoto(photo)
        setPhoto(null)
      }
      const payload = {
        name: profile.name,
        mobile: profile.mobile,
        city: profile.city,
        skills: profile.skills,
        bio: profile.bio,
        ...(user.role === 'volunteer' ? {
          ...(profile.gender ? { gender: profile.gender } : {}),
          ...(profile.dateOfBirth ? { dateOfBirth: dateValue(profile.dateOfBirth) } : {}),
        } : {}),
      }
      const response = await api.patch('/me/profile', payload)
      setProfile(response.data.profile)
      setCompletion(response.data.profileCompletion)
      setMissingFields(response.data.missingFields)
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t save your profile.'))
    } finally {
      setSaving(false)
    }
  }

  if (status === 'loading') return <main className="min-h-screen bg-slate-50 px-4 py-10"><div className="mx-auto max-w-3xl"><Spinner label="Loading your profile" /></div></main>
  if (status === 'error') return <main className="min-h-screen bg-slate-50 px-4 py-10"><div className="mx-auto max-w-3xl rounded-lg border border-red-200 bg-red-50 p-5 text-red-900"><p role="alert">{error}</p><button onClick={load} className="mt-3 min-h-11 font-bold underline">Try again</button></div></main>

  const incomplete = completion < 100
  return <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12"><div className="mx-auto max-w-3xl">
    <div className="flex flex-wrap items-center justify-between gap-3"><Link to={user.role === 'organizer' ? '/organizer/events' : '/events'} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-crewup"><ArrowLeft size={16} /> Back to CrewUp</Link><p className="text-sm text-slate-500">{user.email}</p></div>
    <p className="mt-6 text-sm font-bold uppercase tracking-[.12em] text-crewup">Your account</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">Profile</h1><p className="mt-2 text-slate-600">Keep your details current so organizers know who is joining their crew.</p>
    <Card className="mt-6 p-5 sm:p-7"><div className="flex flex-col gap-4 sm:flex-row sm:items-center"><div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-indigo-100 text-crewup">{profile.profilePhotoUrl ? <img className="size-full object-cover" src={profile.profilePhotoUrl} alt="Profile" /> : <Camera size={23} />}</div><div className="min-w-0 flex-1"><p className="text-lg font-bold">Profile completeness</p><p className="mt-1 text-sm text-slate-600">{completion}% complete · {100 - completion}% incomplete</p><div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label="Profile completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completion}><div className="h-full rounded-full bg-crewup transition-all" style={{ width: `${completion}%` }} /></div></div></div>
      {incomplete && <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-bold text-amber-950">Still needed</p><ul className="mt-2 grid gap-1 text-sm text-amber-900 sm:grid-cols-2">{missingFields.map((field) => <li key={field}>• {fieldLabels[field] || field}</li>)}</ul>{missingFields.some((field) => field.endsWith('AcceptedAt')) && <p className="mt-3 text-sm text-amber-900">Accept the required policies in <Link to="/onboarding" className="font-bold underline">profile onboarding</Link>.</p>}</div>}
    </Card>

    <Card className="mt-5 p-5 sm:p-7"><form className="grid gap-5 sm:grid-cols-2" onSubmit={save} noValidate>
      <Input id="profile-name" label="Full name" autoComplete="name" value={profile.name || ''} onChange={(event) => { update('name', event.target.value); setFieldErrors((current) => ({ ...current, name: '' })) }} error={fieldErrors.name} required />
      <Input id="profile-mobile" label="Indian mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" value={profile.mobile || ''} onChange={(event) => { update('mobile', event.target.value.replace(/\D/g, '').slice(0, 10)); setFieldErrors((current) => ({ ...current, mobile: '' })) }} error={fieldErrors.mobile} required />
      <Input id="profile-city" label="City" autoComplete="address-level2" value={profile.city || ''} onChange={(event) => { update('city', event.target.value); setFieldErrors((current) => ({ ...current, city: '' })) }} error={fieldErrors.city} required />
      {user.role === 'volunteer' && <>
        <div className="grid gap-1.5"><label htmlFor="profile-gender" className="text-sm font-semibold text-slate-700">Gender</label><select id="profile-gender" value={profile.gender || ''} onChange={(event) => { update('gender', event.target.value); setFieldErrors((current) => ({ ...current, gender: '' })) }} className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base ${fieldErrors.gender ? 'border-red-500' : 'border-slate-300'}`}><option value="">Choose an option</option><option value="woman">Woman</option><option value="man">Man</option><option value="nonBinary">Non-binary</option><option value="preferNotToSay">Prefer not to say</option></select>{fieldErrors.gender && <p className="text-sm text-red-700">{fieldErrors.gender}</p>}</div>
        <Input id="profile-dob" label="Date of birth" type="date" value={dateValue(profile.dateOfBirth)} onChange={(event) => { update('dateOfBirth', event.target.value); setFieldErrors((current) => ({ ...current, dateOfBirth: '' })) }} error={fieldErrors.dateOfBirth} required />
      </>}
      <Input id="profile-photo" label="Profile photo (JPG or PNG, max 2 MB)" type="file" accept="image/jpeg,image/png" onChange={selectPhoto} error={photoError} />
      <Input id="profile-skills" label="Skills (comma separated)" value={(profile.skills || []).join(', ')} onChange={(event) => { update('skills', event.target.value.split(',').map((skill) => skill.trim()).filter(Boolean)); setFieldErrors((current) => ({ ...current, skills: '' })) }} error={fieldErrors.skills} />
      <div className="sm:col-span-2"><Textarea id="profile-bio" label="Bio (up to 100 words)" rows={4} value={profile.bio || ''} onChange={(event) => { update('bio', event.target.value); setFieldErrors((current) => ({ ...current, bio: '' })) }} error={fieldErrors.bio} /></div>
      <div className="sm:col-span-2"><p className="text-xs leading-5 text-slate-500">Terms accepted: {profile.termsAcceptedAt ? new Date(profile.termsAcceptedAt).toLocaleDateString() : 'Not accepted'} · Privacy accepted: {profile.privacyAcceptedAt ? new Date(profile.privacyAcceptedAt).toLocaleDateString() : 'Not accepted'}</p></div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800 sm:col-span-2" role="alert">{error}</p>}
      <div className="sm:col-span-2"><Button type="submit" disabled={saving} className="w-full sm:w-auto">{saving ? 'Saving…' : 'Save profile'}</Button></div>
    </form></Card>
  </div></main>
}
