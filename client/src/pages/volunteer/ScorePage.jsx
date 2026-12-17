import { useCallback, useEffect, useState } from 'react'
import api, { getApiError } from '../../api/client'
import Badge from '../../components/Badge'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import Spinner from '../../components/Spinner'

export default function ScorePage() {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const response = await api.get('/me/score')
      setData(response.data)
      setStatus('ready')
    } catch (requestError) {
      setError(getApiError(requestError, 'We couldn’t load your score history.'))
      setStatus('error')
    }
  }, [])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-crewup">Reliability, recognized</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Your score</h1>
        <p className="mt-2 text-slate-600">Your score grows when you show up and take part.</p>
      </div>
      {status === 'loading' && <Spinner label="Loading score history" />}
      {status === 'error' && <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-900"><p role="alert">{error}</p><button onClick={load} className="mt-3 min-h-11 font-bold underline">Try again</button></div>}
      {status === 'ready' && (
        <>
          <Card className="mb-6 bg-gradient-to-br from-indigo-50 to-white p-6 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-wide text-crewup">Trust score</p>
            <div className="mt-2 flex items-end gap-2"><span className="text-5xl font-black tracking-tight text-slate-950">{data.trustScore}</span><span className="pb-1 text-slate-500">/ 100</span></div>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-indigo-100" role="progressbar" aria-label="Trust score" aria-valuemin="0" aria-valuemax="100" aria-valuenow={data.trustScore}>
              <div className="h-full rounded-full bg-crewup transition-all" style={{ width: `${data.trustScore}%` }} />
            </div>
          </Card>
          <div className="mb-4"><h2 className="text-xl font-bold text-slate-950">Score history</h2><p className="mt-1 text-sm text-slate-600">Every event that changed your score.</p></div>
          {data.scoreEvents.length === 0 && <EmptyState title="No score changes yet" description="Attend an event to start building your score history." />}
          {data.scoreEvents.length > 0 && <div className="grid gap-3">{data.scoreEvents.map((entry) => {
            const event = entry.applicationId?.eventId
            const positive = entry.delta > 0
            return (
              <Card key={entry._id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-950">{event?.title || 'Community event'}</p>
                  <p className="mt-1 text-sm text-slate-500">{new Date(entry.createdAt).toLocaleDateString()} · {event?.city || 'CrewUp'}</p>
                  <Badge status={entry.reason} className="mt-2" />
                </div>
                <span className={`shrink-0 text-xl font-extrabold ${positive ? 'text-green-700' : 'text-red-700'}`}>{positive ? '+' : ''}{entry.delta}</span>
              </Card>
            )
          })}</div>}
        </>
      )}
    </div>
  )
}
