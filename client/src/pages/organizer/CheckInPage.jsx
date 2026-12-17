import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { getApiError } from '../../api/client'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Input from '../../components/Input'
import Spinner from '../../components/Spinner'

export default function CheckInPage() {
  const { eventId } = useParams()
  const [event, setEvent] = useState(null)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const response = await api.get(`/events/${eventId}`)
      setEvent(response.data.event)
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load this event.'))
      setStatus('error')
    }
  }, [eventId])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function submit(eventSubmit) {
    eventSubmit.preventDefault()
    const normalized = code.trim().toUpperCase()
    if (!/^[A-F0-9]{8}$/.test(normalized)) {
      setCodeError('Enter the 8-character check-in code from the volunteer’s application.')
      return
    }
    setCodeError('')
    setError('')
    setMessage('')
    setChecking(true)
    try {
      const response = await api.post(`/events/${eventId}/checkin`, { code: normalized })
      setMessage(`Checked in successfully. ${response.data.application.volunteerId?.name || 'The volunteer'} attended.`)
      setCode('')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t check in this volunteer.'))
    } finally {
      setChecking(false)
    }
  }

  if (status === 'loading') return <Spinner label="Loading check-in" />
  if (status === 'error') return <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-900"><p role="alert">{error}</p><button onClick={load} className="mt-3 min-h-11 font-bold underline">Try again</button></div>

  return (
    <div className="mx-auto max-w-2xl">
      <Link to={`/organizer/events/${eventId}/applicants`} className="inline-flex min-h-11 items-center text-sm font-bold text-crewup">← Applicants</Link>
      <p className="mt-3 text-sm font-bold uppercase tracking-[0.12em] text-crewup">Event check-in</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">{event.title}</h1>
      <Card className="mt-6 p-5 sm:p-7">
        <div className="flex items-center gap-3"><Badge status="open">Ready</Badge><p className="text-sm text-slate-600">Ask the volunteer to show their QR code or code.</p></div>
        <form className="mt-6 grid gap-4" onSubmit={submit} noValidate>
          <Input id="check-in-code" label="Check-in code" value={code} onChange={(inputEvent) => { setCode(inputEvent.target.value); setCodeError(''); setError(''); setMessage('') }} error={codeError} autoComplete="off" maxLength={8} placeholder="A1B2C3D4" />
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
          {message && <p className="rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-900" role="status">{message}</p>}
          <Button type="submit" disabled={checking} className="w-full sm:w-auto">{checking ? 'Checking in…' : 'Check in volunteer'}</Button>
        </form>
      </Card>
    </div>
  )
}
