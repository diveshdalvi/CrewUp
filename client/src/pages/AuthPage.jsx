import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { getApiError } from '../api/client'
import useAuth from '../auth/useAuth'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'
import Spinner from '../components/Spinner'
import { roleHome } from '../auth/paths'

export default function AuthPage({ mode }) {
  const registering = mode === 'register'
  const { user, status, login, register, googleSignIn } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '', password: '', role: 'volunteer' })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [googleReady, setGoogleReady] = useState(false)

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId) return undefined
    const renderButton = () => {
      if (!window.google?.accounts?.id) return
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          setSubmitting(true)
          setSubmitError('')
          try {
            const signedInUser = await googleSignIn(credential, values.role)
            navigate(signedInUser.onboardingCompleted ? roleHome(signedInUser.role) : '/onboarding', { replace: true })
          } catch (error) {
            setSubmitError(getApiError(error, 'Google sign-in failed.'))
          } finally {
            setSubmitting(false)
          }
        },
      })
      const target = document.getElementById('google-sign-in-button')
      if (target) {
        target.replaceChildren()
        window.google.accounts.id.renderButton(target, { theme: 'outline', size: 'large', shape: 'rectangular', text: registering ? 'signup_with' : 'signin_with', width: Math.min(360, window.innerWidth - 48) })
        setGoogleReady(true)
      }
    }
    if (window.google?.accounts?.id) {
      renderButton()
      return undefined
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = renderButton
    document.head.appendChild(script)
    return () => { script.onload = null }
  }, [googleSignIn, navigate, registering, values.role])

  if (status === 'loading') return <Spinner label="Restoring your session" />
  if (user) return <Navigate to={user.onboardingCompleted ? roleHome(user.role) : '/onboarding'} replace />

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setSubmitError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!values.email.trim()) nextErrors.email = 'Enter your email address.'
    if (registering && values.password.length < 8) nextErrors.password = 'Use at least 8 characters.'
    if (!registering && !values.password) nextErrors.password = 'Enter your password.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    setSubmitError('')
    try {
      const signedInUser = registering
        ? await register({
            email: values.email.trim(),
            password: values.password,
            role: values.role,
          })
        : await login({ email: values.email.trim(), password: values.password })
            navigate(signedInUser.onboardingCompleted ? roleHome(signedInUser.role) : '/onboarding', { replace: true })
    } catch (error) {
      setSubmitError(getApiError(error, registering ? 'We couldn’t create your account.' : 'We couldn’t sign you in.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[0.9fr_1.1fr]">
        <section className="hidden flex-col justify-between bg-crewup p-10 text-white lg:flex">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em]">CrewUp</p>
            <h1 className="mt-16 text-4xl font-extrabold leading-tight">Good work starts with showing up.</h1>
            <p className="mt-5 max-w-sm text-indigo-100">Find local events, meet your community, and make every hour count.</p>
          </div>
          <p className="text-sm text-indigo-200">Community is a team effort.</p>
        </section>

        <Card className="border-0 p-6 shadow-none sm:p-10">
          <div className="mb-7 lg:hidden">
            <p className="text-sm font-bold uppercase tracking-[0.15em] text-crewup">CrewUp</p>
          </div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-crewup">{registering ? 'Join the community' : 'Welcome back'}</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">{registering ? 'Create your account' : 'Sign in to CrewUp'}</h2>
          <p className="mt-2 text-slate-600">{registering ? 'Choose how you’d like to take part.' : 'Pick up where you left off.'}</p>

          {registering && <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold text-slate-700">I’m joining as a</legend><div className="grid grid-cols-2 gap-3">{['volunteer', 'organizer'].map((role) => <label key={role} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-semibold capitalize ${values.role === role ? 'border-crewup bg-indigo-50 text-indigo-900' : 'border-slate-300 text-slate-700'}`}><input type="radio" name="role" value={role} checked={values.role === role} onChange={() => update('role', role)} className="accent-crewup" />{role}</label>)}</div></fieldset>}
          <div className="mt-5 grid justify-items-center gap-2"><div id="google-sign-in-button" className="min-h-10 max-w-full" />{!import.meta.env.VITE_GOOGLE_CLIENT_ID && <p className="text-xs text-slate-500">Google sign-in is unavailable until configured.</p>}{googleReady && <span className="sr-only">Google sign-in ready</span>}</div>
          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wider text-slate-400"><span className="h-px flex-1 bg-slate-200" />or continue with email<span className="h-px flex-1 bg-slate-200" /></div>
          <form className="grid gap-5" onSubmit={handleSubmit} noValidate>
            <Input id="email" label="Email address" type="email" autoComplete="email" value={values.email} onChange={(event) => update('email', event.target.value)} error={errors.email} required />
            <Input id="password" label="Password" type="password" autoComplete={registering ? 'new-password' : 'current-password'} value={values.password} onChange={(event) => update('password', event.target.value)} error={errors.password} required />
            {!registering && <Link to="/forgot-password" className="-mt-3 min-h-11 justify-self-end self-center text-sm font-semibold text-crewup underline underline-offset-4">Forgot password?</Link>}

            {submitError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{submitError}</p>}
            <Button type="submit" disabled={submitting} className="mt-1 w-full">
              {submitting ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            {registering ? 'Already have an account?' : 'New to CrewUp?'}{' '}
            <Link className="font-bold text-crewup underline decoration-indigo-200 underline-offset-4 hover:decoration-crewup" to={registering ? '/login' : '/register'}>
              {registering ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </Card>
      </div>
    </main>
  )
}
