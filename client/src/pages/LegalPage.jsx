import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Card from '../components/Card'

export default function LegalPage({ type }) {
  const terms = type === 'terms'
  return <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12">
    <div className="mx-auto max-w-3xl"><Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-crewup"><ArrowLeft size={16} /> Back to CrewUp</Link>
      <p className="mt-7 text-sm font-bold uppercase tracking-[.15em] text-crewup">CrewUp · Draft policy</p><h1 className="mt-2 text-4xl font-black tracking-tight">{terms ? 'Terms of Use' : 'Privacy Policy'}</h1><p className="mt-3 text-sm text-slate-500">Placeholder content · Last updated December 17, 2026</p>
      <Card className="mt-7 space-y-7 p-6 sm:p-9">
        {terms ? <>
          <section><h2 className="text-lg font-bold">1. Using CrewUp</h2><p className="mt-2 text-sm leading-7 text-slate-600">CrewUp helps volunteers find events and helps organizers coordinate volunteer opportunities. By using the service, you agree to use it lawfully and to provide accurate information when creating an account or posting an event.</p></section>
          <section><h2 className="text-lg font-bold">2. Accounts and participation</h2><p className="mt-2 text-sm leading-7 text-slate-600">Keep your sign-in details secure. Volunteers must be 18 or older. Organizers are responsible for providing accurate event information and communicating event requirements.</p></section>
          <section><h2 className="text-lg font-bold">3. Events and conduct</h2><p className="mt-2 text-sm leading-7 text-slate-600">Event participation is arranged between volunteers and organizers. Treat other participants respectfully and follow the event instructions and applicable laws.</p></section>
          <section><h2 className="text-lg font-bold">4. Service availability</h2><p className="mt-2 text-sm leading-7 text-slate-600">CrewUp is provided as a service to support community opportunities. Features may change as the service develops.</p></section>
          <section><h2 className="text-lg font-bold">5. Contact</h2><p className="mt-2 text-sm leading-7 text-slate-600">Questions about these terms can be sent to <a className="font-semibold text-crewup underline" href="mailto:support@crewup.example">support@crewup.example</a>.</p></section>
        </> : <>
          <section><h2 className="text-lg font-bold">1. Information we collect</h2><p className="mt-2 text-sm leading-7 text-slate-600">CrewUp uses the information you provide, such as your name, email address, account role, event details, and applications, to operate the service.</p></section>
          <section><h2 className="text-lg font-bold">2. How information is used</h2><p className="mt-2 text-sm leading-7 text-slate-600">Account and application information is used to help volunteers discover opportunities and help organizers manage their events. We do not display your password.</p></section>
          <section><h2 className="text-lg font-bold">3. Cookies and security</h2><p className="mt-2 text-sm leading-7 text-slate-600">CrewUp uses a secure session cookie to keep you signed in. We take reasonable steps to protect account information.</p></section>
          <section><h2 className="text-lg font-bold">4. Your choices</h2><p className="mt-2 text-sm leading-7 text-slate-600">You can stop using CrewUp at any time. Contact us to ask a question about information associated with your account.</p></section>
          <section><h2 className="text-lg font-bold">5. Contact</h2><p className="mt-2 text-sm leading-7 text-slate-600">Questions about privacy can be sent to <a className="font-semibold text-crewup underline" href="mailto:privacy@crewup.example">privacy@crewup.example</a>.</p></section>
        </>}
        <p className="border-t border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">This page contains placeholder policy text for demonstration purposes and should be reviewed and replaced before production use.</p>
      </Card>
    </div>
  </main>
}
