import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { getApiError } from '../api/client'
import useAuth from '../auth/useAuth'
import { roleHome } from '../auth/paths'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'
import Textarea from '../components/Textarea'

function maxAdultDate() {
  const date = new Date()
  date.setFullYear(date.getFullYear() - 18)
  return date.toISOString().slice(0, 10)
}

export default function OnboardingPage() {
  const { user, completeOnboarding, uploadProfilePhoto } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ name: user?.name === 'New member' ? '' : user?.name || '', mobile: '', city: '', gender: '', dateOfBirth: '', skills: '', bio: '' })
  const [photo, setPhoto] = useState(null)
  const [terms, setTerms] = useState(false)
  const [privacy, setPrivacy] = useState(false)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  if (user?.onboardingCompleted) return <Navigate to={roleHome(user.role)} replace />

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setError('')
  }

  function selectPhoto(event) {
    const file = event.target.files?.[0] || null
    if (file && !['image/jpeg', 'image/png'].includes(file.type)) {
      setErrors((current) => ({ ...current, photo: 'Choose a JPG or PNG image.' }))
      return
    }
    if (file && file.size > 2 * 1024 * 1024) {
      setErrors((current) => ({ ...current, photo: 'Choose an image smaller than 2 MB.' }))
      return
    }
    setPhoto(file)
    setErrors((current) => ({ ...current, photo: '' }))
  }

  async function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (values.name.trim().length < 2) nextErrors.name = 'Enter your full name.'
    if (!/^[6-9]\d{9}$/.test(values.mobile.trim())) nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number.'
    if (!values.city.trim()) nextErrors.city = 'Enter your city.'
    if (user.role === 'volunteer' && !values.gender) nextErrors.gender = 'Choose a gender option.'
    if (user.role === 'volunteer' && !values.dateOfBirth) nextErrors.dateOfBirth = 'Enter your date of birth.'
    if (values.bio.trim().split(/\s+/).filter(Boolean).length > 100) nextErrors.bio = 'Bio must be 100 words or fewer.'
    const skills = values.skills.split(',').map((skill) => skill.trim()).filter(Boolean)
    if (skills.length > 20 || skills.some((skill) => skill.length > 40)) nextErrors.skills = 'Enter up to 20 skills, each 40 characters or fewer.'
    if (!terms) nextErrors.terms = 'Accept the Terms to continue.'
    if (!privacy) nextErrors.privacy = 'Accept the Privacy Policy to continue.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    setError('')
    try {
      if (photo) await uploadProfilePhoto(photo)
      await completeOnboarding({
        name: values.name.trim(), mobile: values.mobile.trim(), city: values.city.trim(),
        ...(user.role === 'volunteer' ? { gender: values.gender, dateOfBirth: values.dateOfBirth } : {}),
        acceptTerms: terms, acceptPrivacy: privacy,
        skills,
        bio: values.bio.trim(),
      })
      navigate(roleHome(user.role), { replace: true })
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t save your profile.'))
    } finally {
      setSaving(false)
    }
  }

  return <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12"><div className="mx-auto max-w-2xl">
    <Link to="/" className="text-lg font-black tracking-tight text-crewup">CrewUp<span className="text-sunrise">.</span></Link>
    <p className="mt-8 text-sm font-bold uppercase tracking-[.12em] text-crewup">One last step</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">Complete your profile</h1><p className="mt-2 text-slate-600">Add a few details before you continue to CrewUp.</p>
    <Card className="mt-6 p-5 sm:p-8"><form onSubmit={submit} className="grid gap-5" noValidate>
      <Input id="full-name" label="Full name" autoComplete="name" value={values.name} onChange={(event) => update('name', event.target.value)} error={errors.name} required />
      <Input id="mobile" label="Indian mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" value={values.mobile} onChange={(event) => update('mobile', event.target.value.replace(/\D/g, '').slice(0, 10))} error={errors.mobile} required />
      <Input id="city" label="City" autoComplete="address-level2" value={values.city} onChange={(event) => update('city', event.target.value)} error={errors.city} required />
      {user.role === 'volunteer' && <>
        <div className="grid gap-1.5"><label htmlFor="gender" className="text-sm font-semibold text-slate-700">Gender</label><select id="gender" value={values.gender} onChange={(event) => update('gender', event.target.value)} className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base ${errors.gender ? 'border-red-500' : 'border-slate-300'}`}><option value="">Choose an option</option><option value="woman">Woman</option><option value="man">Man</option><option value="nonBinary">Non-binary</option><option value="preferNotToSay">Prefer not to say</option></select>{errors.gender && <p className="text-sm text-red-700">{errors.gender}</p>}</div>
        <Input id="date-of-birth" label="Date of birth" type="date" max={maxAdultDate()} value={values.dateOfBirth} onChange={(event) => update('dateOfBirth', event.target.value)} error={errors.dateOfBirth} required />
      </>}
      <Input id="profile-photo" label="Profile photo (optional, JPG or PNG, up to 2 MB)" type="file" accept="image/jpeg,image/png" onChange={selectPhoto} error={errors.photo} />
      <Input id="skills" label="Skills (optional, comma separated)" placeholder="First aid, gardening, event support" value={values.skills} onChange={(event) => update('skills', event.target.value)} error={errors.skills} />
      <Textarea id="bio" label="About you (optional, up to 100 words)" rows={4} value={values.bio} onChange={(event) => update('bio', event.target.value)} error={errors.bio} />
      <div className="grid gap-3 border-t border-slate-200 pt-5">
        <div><label className="flex min-h-11 items-start gap-3 text-sm leading-6 text-slate-700"><input className="mt-1 size-4 accent-crewup" type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} />I agree to the <Link className="font-semibold text-crewup underline" to="/terms" target="_blank">Terms of Use</Link>.</label>{errors.terms && <p className="pl-7 text-sm text-red-700">{errors.terms}</p>}</div>
        <div><label className="flex min-h-11 items-start gap-3 text-sm leading-6 text-slate-700"><input className="mt-1 size-4 accent-crewup" type="checkbox" checked={privacy} onChange={(event) => setPrivacy(event.target.checked)} />I have read the <Link className="font-semibold text-crewup underline" to="/privacy" target="_blank">Privacy Policy</Link>.</label>{errors.privacy && <p className="pl-7 text-sm text-red-700">{errors.privacy}</p>}</div>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <Button type="submit" disabled={saving} className="w-full">{saving ? 'Saving profile…' : 'Complete profile'}</Button>
    </form></Card>
  </div></main>
}
