// "Next run" trigger + schedule popover, with its three states: ran before, never ran, inactive.
import { useState } from 'react'
import { CalendarClock, CircleCheck, Hourglass, Zap } from 'lucide-react'

const JOB = {
  ran: { status: 'active', last: 'Nov 8, 2026, 7:12 PM', next: 'Nov 11, 2026, 7:12 PM', short: '11 Nov 2026, 7:12 PM', inDays: 1, every: 3, progress: 66, from: 'Nov 8, 2026', to: 'Nov 11, 2026' },
  first: { status: 'active', last: null, next: 'Dec 12, 2026, 7:12 PM', short: '12 Dec 2026, 7:12 PM', inDays: 26, every: 30, progress: 0, from: 'Today', to: 'Dec 12, 2026' },
  inactive: { status: 'inactive', every: 30 },
}

const Chip = ({ on }) => (
  <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${on ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'}`}>
    <i className={`size-1.5 rounded-full ${on ? 'bg-emerald-500' : 'bg-muted-foreground/50'}`} />{on ? 'Active' : 'Inactive'}
  </span>
)
const Freq = ({ n }) => <div className="flex items-center gap-1.5 border-t px-5 py-3 text-sm text-muted-foreground"><Zap className="size-4" />Frequency: <span className="font-medium text-foreground">Every {n} days</span></div>

function Popover({ j }) {
  const on = j.status === 'active'
  return (
    <div className="absolute top-full right-0 z-50 mt-2 w-[400px] overflow-hidden rounded-xl border bg-background text-sm shadow-xl">
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <span className="text-base font-semibold">Data sync job</span><Chip on={on} />
      </div>
      {!on ? (
        // inactive: nothing is coming, so no dates, no countdown, one way forward
        <div className="flex flex-col items-start gap-3 px-5 pb-4">
          <p className="text-muted-foreground">Scheduled runs are paused.</p>
          <button className="h-8 rounded-md bg-primary px-3 text-primary-foreground">Open settings</button>
        </div>
      ) : (
        <>
          <div className="px-5 pb-4">
            <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-blue-500" style={{ width: `${j.progress}%` }} /></div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>{j.from}</span><span>Next run in <b className="font-medium text-foreground">{j.inDays} day{j.inDays > 1 ? 's' : ''}</b></span><span>{j.to}</span></div>
          </div>
          {j.last ? (
            <div className="grid grid-cols-2 divide-x border-t">
              <div className="flex flex-col gap-1 px-5 py-3"><span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Last run</span><span className="font-medium">{j.last}</span><span className="flex items-center gap-1 text-xs text-emerald-700"><CircleCheck className="size-3.5" />Completed successfully</span></div>
              <div className="flex flex-col gap-1 px-5 py-3"><span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Next run</span><span className="font-medium">{j.next}</span><span className="flex items-center gap-1 text-xs text-muted-foreground"><Hourglass className="size-3.5" />Upcoming</span></div>
            </div>
          ) : (
            // never ran: one line about the first run instead of an empty "last run" column
            <div className="flex items-center gap-2 border-t px-5 py-3"><Hourglass className="size-4 text-muted-foreground" />First run on <span className="font-medium">{j.next}</span></div>
          )}
        </>
      )}
      <Freq n={j.every} />
    </div>
  )
}

export function NextRun() {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState('ran')
  const j = JOB[state]
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex h-9 items-center gap-2 rounded-md border px-3 text-sm whitespace-nowrap shadow-xs hover:bg-muted">
        <CalendarClock className="size-4 text-muted-foreground" />
        <span className="text-muted-foreground">Next run</span>
        {j.status === 'active' ? <span className="font-medium text-foreground">{j.short}</span> : <span className="text-muted-foreground">Not scheduled</span>}
      </button>
      {open && <Popover j={j} />}
      {open && (
        <div className="absolute top-full right-[410px] z-50 mt-2 flex flex-col gap-1 rounded-md border bg-background p-1 text-xs shadow">
          <span className="px-2 py-1 text-muted-foreground">Preview state</span>
          {[['ran', 'Has run'], ['first', 'Never run'], ['inactive', 'Inactive']].map(([k, l]) => (
            <button key={k} onClick={() => setState(k)} className={`rounded px-2 py-1 text-left ${state === k ? 'bg-muted font-medium' : 'hover:bg-muted'}`}>{l}</button>
          ))}
        </div>
      )}
    </div>
  )
}
