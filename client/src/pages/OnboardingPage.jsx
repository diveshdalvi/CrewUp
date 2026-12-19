import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Radio, RadioGroup } from '@heroui/react'
import { Check, Upload, UserRound } from 'lucide-react'
import { getApiError } from '../api/client'
import useAuth from '../auth/useAuth'
import { roleHome } from '../auth/paths'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'
import PageSeo from '../components/PageSeo'
import Textarea from '../components/Textarea'
import AuthLayout from '../layouts/AuthLayout'

function makeSchema(isVolunteer) { return z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(100),
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
  city: z.string().trim().min(1, 'Choose your city.'),
  gender: z.string(), dateOfBirth: z.string(),
  skills: z.string().optional(), bio: z.string().max(2000).optional(),
  acceptTerms: z.literal(true, { error: 'Accept the Terms to continue.' }),
  acceptPrivacy: z.literal(true, { error: 'Accept the Privacy Policy to continue.' }),
}).superRefine((values, context) => {
  if (isVolunteer && !values.gender) context.addIssue({ code: 'custom', path: ['gender'], message: 'Choose a gender option.' })
  if (isVolunteer && !values.dateOfBirth) context.addIssue({ code: 'custom', path: ['dateOfBirth'], message: 'Enter your date of birth.' })
  if (isVolunteer && values.dateOfBirth && values.dateOfBirth > maxAdultDate()) context.addIssue({ code: 'custom', path: ['dateOfBirth'], message: 'Volunteers must be 18 or older.' })
  const skills = (values.skills || '').split(',').map((skill) => skill.trim()).filter(Boolean)
  if (skills.length > 20 || skills.some((skill) => skill.length > 40)) context.addIssue({ code: 'custom', path: ['skills'], message: 'Enter up to 20 skills, each 40 characters or fewer.' })
  if ((values.bio || '').trim().split(/\s+/).filter(Boolean).length > 100) context.addIssue({ code: 'custom', path: ['bio'], message: 'Bio must be 100 words or fewer.' })
}) }

function maxAdultDate() { const date = new Date(); date.setFullYear(date.getFullYear() - 18); return date.toISOString().slice(0, 10) }

export default function OnboardingPage() {
  const { user, completeOnboarding, uploadProfilePhoto } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const steps = ['About you', 'Optional details', 'Review']
  const { register, handleSubmit, trigger, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(makeSchema(user?.role === 'volunteer')), mode: 'onBlur',
    defaultValues: { name: user?.name === 'New member' ? '' : user?.name || '', mobile: '', city: '', gender: '', dateOfBirth: '', skills: '', bio: '', acceptTerms: false, acceptPrivacy: false },
  })
  const values = watch()
  const wordCount = useMemo(() => (values.bio || '').trim().split(/\s+/).filter(Boolean).length, [values.bio])
  if (user?.onboardingCompleted) return <Navigate to={roleHome(user.role)} replace />

  async function next() {
    const fields = step === 0 ? ['name', 'mobile', 'city', ...(user.role === 'volunteer' ? ['gender', 'dateOfBirth'] : [])] : ['skills', 'bio']
    const valid = await trigger(fields)
    if (valid) { setError(''); setStep((current) => current + 1) }
  }

  function selectPhoto(event) {
    const file = event.target.files?.[0] || null
    if (file && !['image/jpeg', 'image/png'].includes(file.type)) { setError('Choose a JPG or PNG image.'); return }
    if (file && file.size > 2 * 1024 * 1024) { setError('Choose an image smaller than 2 MB.'); return }
    setPhoto(file); setPreview(file ? URL.createObjectURL(file) : ''); setError('')
  }

  async function finish(valuesToSave) {
    setSaving(true); setError('')
    try {
      if (photo) await uploadProfilePhoto(photo)
      const skills = (valuesToSave.skills || '').split(',').map((skill) => skill.trim()).filter(Boolean)
      await completeOnboarding({
        name: valuesToSave.name.trim(), mobile: valuesToSave.mobile.trim(), city: valuesToSave.city.trim(),
        ...(user.role === 'volunteer' ? { gender: valuesToSave.gender, dateOfBirth: valuesToSave.dateOfBirth } : {}),
        acceptTerms: valuesToSave.acceptTerms, acceptPrivacy: valuesToSave.acceptPrivacy, skills, bio: (valuesToSave.bio || '').trim(),
      })
      navigate(roleHome(user.role), { replace: true })
    } catch (requestError) { setError(getApiError(requestError, 'We couldn’t save your profile. Your details are still here; please try again.')) }
    finally { setSaving(false) }
  }

  return <AuthLayout><PageSeo title="Complete your profile" description="Add your details to finish setting up your CrewUp account." /><div className="mx-auto w-full max-w-2xl">
    <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">One last step</p><h2 className="mt-1 text-3xl font-bold">Complete your profile</h2><p className="mt-2 text-slate-600 dark:text-slate-300">Your details help organizers know who is coming.</p>
    <ol aria-label="Onboarding progress" className="mt-6 grid grid-cols-3 gap-2">{steps.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined} className="min-w-0"><div className={`h-1.5 rounded-full ${step >= index ? 'bg-indigo-700 dark:bg-indigo-400' : 'bg-slate-200 dark:bg-slate-700'}`} /><p className={`mt-2 text-xs sm:text-sm ${step === index ? 'font-semibold text-indigo-800 dark:text-indigo-200' : 'text-slate-500'}`}><span className="mr-1">{step > index ? '✓' : `${index + 1}.`}</span>{label}</p></li>)}</ol>
    <Card className="mt-5 p-5 sm:p-8"><form onSubmit={step === 2 ? handleSubmit(finish) : (event) => { event.preventDefault(); void next() }} className="grid gap-5" noValidate>
      {step === 0 && <>
        <Input id="full-name" label="Full name" autoComplete="name" {...register('name')} error={errors.name?.message} required />
        <Input id="mobile" label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit Indian number" {...register('mobile', { onChange: (event) => { event.target.value = event.target.value.replace(/\D/g, '').slice(0, 10) } })} error={errors.mobile?.message} required />
        <div className="grid gap-1.5"><label htmlFor="city" className="text-sm font-semibold">City</label><select id="city" {...register('city')} aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? 'city-error' : undefined} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"><option value="">Choose your city</option>{['Mumbai', 'Delhi', 'Bengaluru', 'Chennai'].map((city) => <option key={city} value={city}>{city}</option>)}</select>{errors.city && <p id="city-error" className="text-sm text-red-700">{errors.city.message}</p>}</div>
        {user.role === 'volunteer' && <><fieldset><legend className="mb-2 text-sm font-semibold">Gender</legend><RadioGroup aria-label="Gender" value={values.gender} onChange={(value) => setValue('gender', value, { shouldValidate: true })} className="grid grid-cols-2 gap-2">{[['woman', 'Female'], ['man', 'Male'], ['nonBinary', 'Non-binary'], ['preferNotToSay', 'Prefer not to say']].map(([value, label]) => <Radio key={value} value={value} className="min-h-11 rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700"><Radio.Control><Radio.Indicator /></Radio.Control><Radio.Content>{label}</Radio.Content></Radio>)}</RadioGroup>{errors.gender && <p className="mt-1 text-sm text-red-700">{errors.gender.message}</p>}</fieldset>
          <Input id="date-of-birth" label="Date of birth" type="date" max={maxAdultDate()} {...register('dateOfBirth')} error={errors.dateOfBirth?.message} required /><p className="-mt-3 text-sm text-slate-600 dark:text-slate-300">Volunteers must be 18 or older. Your date of birth is private.</p></>}
      </>}
      {step === 1 && <>
        <div><p className="text-sm font-semibold">Profile photo <span className="font-normal text-slate-500">(optional · needed to apply)</span></p><label htmlFor="profile-photo" className="mt-2 flex min-h-20 cursor-pointer items-center gap-4 rounded-xl border border-dashed border-slate-300 p-4 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">{preview ? <img src={preview} alt="Selected profile preview" width="56" height="56" className="size-14 rounded-full object-cover" /> : <span className="flex size-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800"><UserRound aria-hidden="true" /></span>}<span className="text-sm">Choose JPG or PNG, up to 2 MB</span><Upload className="ml-auto" size={20} aria-hidden="true" /></label><input id="profile-photo" type="file" accept="image/jpeg,image/png" onChange={selectPhoto} className="sr-only" /></div>
        <Input id="skills" label="Skills (optional · needed to apply)" placeholder="First aid, event support, hospitality" value={values.skills} onChange={(event) => setValue('skills', event.target.value, { shouldDirty: true, shouldValidate: true })} error={errors.skills?.message} /><p className="-mt-3 text-xs text-slate-500">Separate skills with commas. Up to 20.</p>
        <Textarea id="bio" label="About you (optional · needed to apply)" rows={4} value={values.bio} onChange={(event) => setValue('bio', event.target.value, { shouldDirty: true, shouldValidate: true })} error={errors.bio?.message} /><p className="-mt-3 text-right text-xs text-slate-500">{wordCount}/100 words</p>
      </>}
      {step === 2 && <><div className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700 dark:bg-slate-800 dark:text-slate-200"><p className="font-semibold">Check your details</p><p className="mt-2">{values.name} · {values.city}</p><p>{values.mobile}</p>{user.role === 'volunteer' && <p>Age requirement: 18+</p>}<p className="mt-2">Your skills, photo, and bio can be updated later. A complete profile is needed to apply.</p></div>
        <div className="grid gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
          <label className="flex min-h-11 items-start gap-3 text-sm leading-6"><input type="checkbox" checked={values.acceptTerms} onChange={(event) => setValue('acceptTerms', event.target.checked, { shouldValidate: true })} aria-describedby={errors.acceptTerms ? 'terms-error' : undefined} className="mt-1 size-4 accent-indigo-700" />I agree to the <Link className="font-semibold text-indigo-700 underline dark:text-indigo-300" to="/terms" target="_blank" rel="noreferrer">Terms of Use</Link>.</label>{errors.acceptTerms && <p id="terms-error" className="-mt-2 pl-7 text-sm text-red-700">{errors.acceptTerms.message}</p>}
          <label className="flex min-h-11 items-start gap-3 text-sm leading-6"><input type="checkbox" checked={values.acceptPrivacy} onChange={(event) => setValue('acceptPrivacy', event.target.checked, { shouldValidate: true })} aria-describedby={errors.acceptPrivacy ? 'privacy-error' : undefined} className="mt-1 size-4 accent-indigo-700" />I have read the <Link className="font-semibold text-indigo-700 underline dark:text-indigo-300" to="/privacy" target="_blank" rel="noreferrer">Privacy Policy</Link>.</label>{errors.acceptPrivacy && <p id="privacy-error" className="-mt-2 pl-7 text-sm text-red-700">{errors.acceptPrivacy.message}</p>}
        </div>
      </>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">{error}</p>}
      <div className="flex gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">{step > 0 && <Button type="button" variant="secondary" className="flex-1" onPress={() => setStep((current) => current - 1)}>Back</Button>}{step < 2 ? <Button type="submit" className="flex-1">Continue</Button> : <Button type="submit" disabled={saving} className="flex-1">{saving ? 'Saving profile…' : <><Check size={18} aria-hidden="true" />Finish setup</>}</Button>}</div>
    </form></Card>
  </div></AuthLayout>
}
