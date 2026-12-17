import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { getApiError } from '../api/client'
import Button from '../components/Button'
import Card from '../components/Card'
import Input from '../components/Input'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [complete, setComplete] = useState(false)
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (password.length < 8) nextErrors.password = 'Use at least 8 characters.'
    if (password !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    if (!token) nextErrors.token = 'This reset link is missing its token.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    setError('')
    try {
      await api.post('/auth/reset-password', { token, password })
      setComplete(true)
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t reset your password. Request a new link.'))
    } finally {
      setSaving(false)
    }
  }

  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 sm:px-6"><Card className="w-full max-w-md p-6 sm:p-8">
    <Link to="/" className="text-lg font-black tracking-tight text-crewup">CrewUp<span className="text-sunrise">.</span></Link>
    <p className="mt-7 text-sm font-bold uppercase tracking-[.12em] text-crewup">Account recovery</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Reset your password</h1>
    {complete ? <div className="mt-6"><p className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-900" role="status">Your password has been reset. You can now sign in.</p><Link to="/login" className="mt-5 flex min-h-11 items-center justify-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white">Go to sign in</Link></div> : <form className="mt-6 grid gap-5" onSubmit={submit} noValidate>
      <Input id="new-password" label="New password" type="password" autoComplete="new-password" required value={password} onChange={(event) => { setPassword(event.target.value); setFieldErrors((current) => ({ ...current, password: '' })) }} error={fieldErrors.password} />
      <Input id="confirm-password" label="Confirm new password" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setFieldErrors((current) => ({ ...current, confirmPassword: '' })) }} error={fieldErrors.confirmPassword} />
      {fieldErrors.token && <p className="text-sm text-red-700">{fieldErrors.token}</p>}
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      <Button type="submit" className="w-full" disabled={saving}>{saving ? 'Resetting…' : 'Reset password'}</Button>
    </form>}
    {!complete && <p className="mt-6 text-center text-sm text-slate-600"><Link to="/forgot-password" className="font-semibold text-crewup underline underline-offset-4">Request a new link</Link></p>}
  </Card></main>
}
