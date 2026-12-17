import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Camera, X } from 'lucide-react'
import api, { getApiError } from '../../api/client'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import Input from '../../components/Input'
import Spinner from '../../components/Spinner'

const Scanner = lazy(() => import('@yudiel/react-qr-scanner').then((module) => ({ default: module.Scanner })))

export default function CheckInPage() {
  const { eventId } = useParams()
  const [event, setEvent] = useState(null)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [scannerPaused, setScannerPaused] = useState(false)
  const [scanResult, setScanResult] = useState(null)
  const attemptedCodes = useRef(new Set())
  const checkingRef = useRef(false)
  const scannerPausedRef = useRef(false)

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

  async function checkInCode(rawCode) {
    const normalized = rawCode.trim().toUpperCase()
    if (!/^[A-F0-9]{8}$/.test(normalized)) {
      return { ok: false, message: 'Enter a valid 8-character check-in code.' }
    }
    if (attemptedCodes.current.has(normalized)) {
      return { ok: false, message: 'This code has already been submitted on this page.' }
    }
    if (checkingRef.current) return { ok: false, message: 'A check-in is already in progress.' }

    attemptedCodes.current.add(normalized)
    checkingRef.current = true
    setChecking(true)
    setCodeError('')
    setError('')
    setMessage('')
    try {
      const response = await api.post(`/events/${eventId}/checkin`, { code: normalized })
      const resultMessage = `Checked in successfully. ${response.data.application.volunteerId?.name || 'The volunteer'} attended.`
      setMessage(resultMessage)
      return { ok: true, message: resultMessage }
    } catch (requestError) {
      const errorMessage = getApiError(requestError, 'We couldn’t check in this volunteer.')
      setError(errorMessage)
      return { ok: false, message: errorMessage }
    } finally {
      checkingRef.current = false
      setChecking(false)
    }
  }

  async function submit(eventSubmit) {
    eventSubmit.preventDefault()
    const result = await checkInCode(code)
    if (result.ok) setCode('')
    else if (!/^[A-F0-9]{8}$/i.test(code.trim())) setCodeError(result.message)
    else setError(result.message)
  }

  async function onScan(detectedCodes) {
    const scannedCode = detectedCodes?.[0]?.rawValue
    if (!scannedCode || scannerPausedRef.current) return
    scannerPausedRef.current = true
    setScannerPaused(true)
    const result = await checkInCode(scannedCode)
    setScanResult(result)
  }

  function closeScanner() {
    setScannerOpen(false)
    setScannerPaused(false)
    scannerPausedRef.current = false
    setScanResult(null)
  }

  useEffect(() => {
    if (!scannerOpen) return undefined
    function handleEscape(event) {
      if (event.key === 'Escape') closeScanner()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [scannerOpen])

  function scanAnother() {
    setScanResult(null)
    scannerPausedRef.current = false
    setScannerPaused(false)
  }

  if (status === 'loading') return <Spinner label="Loading check-in" />
  if (status === 'error') return <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-900"><p role="alert">{error}</p><button onClick={load} className="mt-3 min-h-11 font-bold underline">Try again</button></div>

  return (
    <div className="mx-auto max-w-2xl">
      <Link to={`/organizer/events/${eventId}/applicants`} className="inline-flex min-h-11 items-center text-sm font-bold text-crewup">← Applicants</Link>
      <p className="mt-3 text-sm font-bold uppercase tracking-[0.12em] text-crewup">Event check-in</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">{event.title}</h1>
      <Card className="mt-6 p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><Badge status="open">Ready</Badge><p className="text-sm text-slate-600">Scan a volunteer’s QR code or enter their code.</p></div><Button type="button" variant="secondary" onClick={() => { setScannerOpen(true); setScanResult(null) }} className="w-full sm:w-auto"><Camera size={17} />Scan QR</Button></div>
        <form className="mt-6 grid gap-4" onSubmit={submit} noValidate>
          <Input id="check-in-code" label="Check-in code" value={code} onChange={(inputEvent) => { setCode(inputEvent.target.value); setCodeError(''); setError(''); setMessage('') }} error={codeError} autoComplete="off" maxLength={8} placeholder="A1B2C3D4" />
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
          {message && <p className="rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-900" role="status">{message}</p>}
          <Button type="submit" disabled={checking} className="w-full sm:w-auto">{checking ? 'Checking in…' : 'Check in volunteer'}</Button>
        </form>
      </Card>
      {scannerOpen && <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeScanner() }}>
        <section role="dialog" aria-modal="true" aria-labelledby="scan-dialog-title" className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
          <div className="flex items-start justify-between gap-4"><div><h2 id="scan-dialog-title" className="text-xl font-bold text-slate-950">Scan volunteer QR code</h2><p className="mt-1 text-sm text-slate-600">Point the camera at the check-in QR code.</p></div><button type="button" onClick={closeScanner} className="flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100" aria-label="Close QR scanner"><X size={20} /></button></div>
          <div className="mt-5 overflow-hidden rounded-xl bg-slate-950">{!scannerPaused && <Suspense fallback={<div className="grid aspect-square place-items-center px-6 text-center text-sm text-white">Preparing camera…</div>}><Scanner onScan={onScan} onError={(scanError) => { setScanResult({ ok: false, message: scanError?.message || 'The camera could not start.' }); scannerPausedRef.current = true; setScannerPaused(true) }} paused={scannerPaused || checking} allowMultiple={false} constraints={{ facingMode: 'environment' }} formats={['qr_code']} sound={false} styles={{ container: { width: '100%', aspectRatio: '1 / 1' }, video: { objectFit: 'cover' } }} /></Suspense>}{scannerPaused && !scanResult && <div className="grid aspect-square place-items-center px-6 text-center text-sm text-white">Checking code…</div>}</div>
          {scanResult && <div className={`mt-4 rounded-lg p-4 text-sm leading-6 ${scanResult.ok ? 'bg-green-50 text-green-900' : 'bg-red-50 text-red-900'}`} role={scanResult.ok ? 'status' : 'alert'}><p>{scanResult.message}</p><div className="mt-3 flex flex-wrap gap-2">{!scanResult.ok && <Button type="button" variant="secondary" onClick={scanAnother}>Scan another code</Button>}<Button type="button" onClick={closeScanner}>{scanResult.ok ? 'Done' : 'Close scanner'}</Button></div></div>}
          {!scanResult && <p className="mt-4 text-center text-xs text-slate-500">Camera access is needed to scan. You can close this dialog and enter a code manually.</p>}
        </section>
      </div>}
    </div>
  )
}
