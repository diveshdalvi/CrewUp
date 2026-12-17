import { useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getApiError } from '../api/client'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSending(true)
    try {
      await api.post('/auth/forgot-password', { email: email.trim() })
      setSubmitted(true)
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t process your request. Try again later.'))
    } finally {
      setSending(false)
    }
  }

  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 sm:px-6"><Card className="w-full max-w-md p-6 sm:p-8">
    <Link to="/" className="text-lg font-black tracking-tight text-crewup">CrewUp<span className="text-sunrise">.</span></Link>
    <p className="mt-7 text-sm font-bold uppercase tracking-[.12em] text-crewup">Account recovery</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Forgot password?</h1><p className="mt-2 text-sm leading-6 text-slate-600">Enter your account email and we’ll send a reset link if an account matches.</p>
    {submitted ? <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-900" role="status">If an account exists for that email, a password reset link has been sent. The link expires in 15 minutes.</div> : <form className="mt-6 grid gap-5" onSubmit={submit} noValidate>
      <Input id="forgot-email" label="Email address" type="email" autoComplete="email" required value={email} onChange={(event) => { setEmail(event.target.value); setError('') }} />
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      <Button type="submit" className="w-full" disabled={sending || !email.trim()}>{sending ? 'Sending…' : 'Send reset link'}</Button>
    </form>}
    <p className="mt-6 text-center text-sm text-slate-600"><Link to="/login" className="font-semibold text-crewup underline underline-offset-4">Back to sign in</Link></p>
  </Card></main>
}
