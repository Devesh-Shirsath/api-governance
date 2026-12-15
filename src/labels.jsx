import { useState, useRef, useEffect } from 'react'
import { Filter, Tag, Plus, X, Search, Check, Globe, Pencil, FileText, Trash2, TriangleAlert, Minus, PanelLeft, ChevronDown, Settings, LayoutGrid } from 'lucide-react'

const STATUS = ['Approved', 'Deprecated', 'Retired']
const PRODUCTS = ['PayPdt', 'Corporate Finance and Enterprise', 'Finance Legal and Corporate', 'Technology Cybersecurity']
const PARTNERS = ['Internal', 'External', 'Trusted Partner']
const SEED = ['payments', 'internal', 'deprecated-soon', 'pci', 'partner-facing']
const APIS = ['Payments-V2', 'Create Open Banking Event', 'Update Banking Consumer Service', 'List Banking Cards Merchant', 'Get Banking Cards Merchant', 'Banking Customer Foreign Exchange', 'Banking Models Fraud', 'Banking Cards Credit Card', 'Replace Open Banking Event', 'Digital Customer Onboarding']
  .map((name, i) => ({ name, Status: STATUS[[0, 0, 0, 1, 0, 0, 2, 0, 1, 0][i]], Products: PRODUCTS[i % 4], Partners: PARTNERS[i % 3] }))
const NAMES = APIS.map((a) => a.name)
const DOT = { Approved: 'bg-green-600', Deprecated: 'border-[1.5px] border-amber-600', Retired: 'bg-red-600' }
const NO_FILTERS = { Labels: [], Status: [], Team: [], Products: [], Partners: [] }

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()
const match = (l, q) => l.toLowerCase().includes(q.trim().toLowerCase())
const apis = (n) => `${n} API${n === 1 ? '' : 's'}`
const POP = 'absolute z-50 overflow-hidden rounded-lg border bg-background text-sm font-normal text-foreground shadow-lg'
const ICON_BTN = 'grid shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary'

// closes on outside click or Escape; [data-trigger] buttons toggle themselves
function useDismiss(ref, close) {
  useEffect(() => {
    const down = (e) => { if (ref.current && !ref.current.contains(e.target) && !e.target.closest('[data-trigger]')) close() }
    const key = (e) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', down); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key) }
  }, [close])
}

const Chip = ({ children, onRemove }) => (
  <span className="inline-flex h-6 min-w-0 shrink-0 items-center gap-1 rounded-md border bg-muted px-2 text-xs whitespace-nowrap">
    <span className="max-w-32 truncate" title={children}>{children}</span>
    {onRemove && <button aria-label={`Remove ${children}`} className="-mr-1 grid size-4 place-items-center rounded text-muted-foreground hover:text-foreground" onClick={onRemove}><X size={12} /></button>}
  </span>
)

// visual checkbox; the parent button owns the click
const Box = ({ on }) => (
  <span className={`grid size-4 shrink-0 place-items-center rounded border ${on ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-background'}`}>
    {on === 'some' ? <Minus size={12} strokeWidth={3} /> : on ? <Check size={12} strokeWidth={3} /> : null}
  </span>
)

const Option = ({ on, onClick, children, meta }) => (
  <button role="checkbox" aria-checked={on === 'some' ? 'mixed' : !!on} onClick={onClick} className="flex h-8 w-full items-center gap-2 px-3 text-left hover:bg-muted">
    <Box on={on} /><span className="min-w-0 flex-1 truncate" title={children}>{children}</span>
    {meta !== undefined && <span className="text-xs text-muted-foreground tabular-nums">{meta}</span>}
  </button>
)

const SearchRow = ({ q, setQ, placeholder, focus }) => (
  <div className="flex h-10 shrink-0 items-center gap-2 border-b px-3"><Search size={14} className="shrink-0 text-muted-foreground" />
    <input autoFocus={focus} value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="w-full min-w-0 bg-transparent text-sm outline-none" />
  </div>
)

const Placeholder = ({ title, className = '' }) => (
  <div className={`flex flex-col items-center justify-center rounded-lg border border-dashed bg-muted p-3 text-center text-xs text-muted-foreground ${className}`}>
    <span className="font-medium">{title}</span><span>Not part of this prototype</span>
  </div>
)

// association only. state(l) → true | false | 'some'
function LabelPicker({ labels, state, onToggle, onClose, onManage, className = '' }) {
  const [q, setQ] = useState(''); const ref = useRef()
  useDismiss(ref, onClose)
  const list = labels.filter((l) => match(l, q))
  return (
    <div ref={ref} className={`${POP} w-60 ${className}`} onClick={(e) => e.stopPropagation()}>
      <SearchRow focus q={q} setQ={setQ} placeholder="Search labels" />
      <div className="max-h-56 overflow-auto py-1">
        {list.map((l) => { const s = state(l); return <Option key={l} on={s} onClick={() => onToggle(l, s)}>{l}</Option> })}
        {!list.length && <p className="px-3 py-4 text-center text-xs text-muted-foreground">{labels.length ? 'No matching labels' : 'No labels yet'}</p>}
      </div>
      <button data-trigger className="flex h-9 w-full items-center border-t px-3 text-xs font-medium text-primary hover:bg-muted" onClick={onManage}>Manage labels</button>
    </div>
  )
}

export function DesignStudio() {
  const [labels, setLabels] = useState(SEED)
  const [map, setMap] = useState(() => Object.fromEntries(NAMES.map((n, i) => [n, i % 3 ? [SEED[i % 5]] : []])))
  const [sel, setSel] = useState(NAMES[0])
  const [checked, setChecked] = useState([])
  const [filters, setFilters] = useState(NO_FILTERS)
  const [open, setOpen] = useState(null) // 'manage' | 'filter' | 'detail' | 'bulk' | `row:${name}`

  const close = () => setOpen(null)
  const toggle = (id) => setOpen((o) => (o === id ? null : id))
  const has = (n, l) => map[n].includes(l)
  const count = (l) => NAMES.filter((n) => has(n, l)).length
  const assign = (names, l, on) => setMap((m) => ({ ...m, ...Object.fromEntries(names.map((n) => [n, on ? [...new Set([...m[n], l])] : m[n].filter((x) => x !== l)])) }))
  // applies a change to a label everywhere it is used: library, APIs and active filter
  const everywhere = (fn) => {
    setLabels(fn); setMap((m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, fn(v)])))
    setFilters((f) => ({ ...f, Labels: fn(f.Labels) }))
  }
  const pickerFor = (names) => ({
    labels, onClose: close, onManage: () => setOpen('manage'),
    state: (l) => { const c = names.filter((n) => has(n, l)).length; return c === 0 ? false : c === names.length ? true : 'some' },
    onToggle: (l, s) => assign(names, l, s !== true),
  })

  const active = Object.entries(filters).flatMap(([f, v]) => v.map((x) => [f, x]))
  const valuesOf = (a, f) => (f === 'Labels' ? map[a.name] : [a[f]])
  const rows = APIS.filter((a) => Object.entries(filters).every(([f, v]) => !v.length || v.some((x) => valuesOf(a, f).includes(x))))
  const facetCount = (f, x) => APIS.filter((a) => valuesOf(a, f).includes(x)).length

  return (
    <main className="flex! flex-row! overflow-hidden" style={{ '--primary': '#0b5cd5', '--color-primary': '#0b5cd5', '--primary-foreground': '#fff', '--color-primary-foreground': '#fff' }}>
      {/* list */}
      <section className="flex w-[clamp(400px,27vw,488px)] shrink-0 flex-col border-r bg-background text-sm">
        <div className="flex h-[50px] shrink-0 items-center gap-2 px-4">
          <PanelLeft size={18} className="text-foreground/80" /><Globe size={16} className="ml-1 text-green-600" /><span className="flex items-center gap-1 text-base font-semibold">REST<ChevronDown size={14} /></span>
          <div className="relative ml-auto flex items-center gap-0.5">
            <button data-trigger title="Manage labels" aria-label="Manage labels" onClick={() => toggle('manage')} className={`${ICON_BTN} size-8 ${open === 'manage' ? 'bg-primary/10 text-primary!' : ''}`}><Tag size={16} /></button>
            {[Settings, LayoutGrid, Search, Plus].map((I, i) => <span key={i} title="Not part of this prototype" className="grid size-8 place-items-center text-foreground/80"><I size={17} /></span>)}
            {open === 'manage' && <ManageLabels labels={labels} count={count} onClose={close}
              onCreate={(l) => setLabels((ls) => [l, ...ls])}
              onRename={(a, b) => everywhere((ls) => ls.map((x) => (x === a ? b : x)))}
              onDelete={(a) => everywhere((ls) => ls.filter((x) => x !== a))} />}
          </div>
        </div>

        <div className="relative flex h-[50px] shrink-0 items-center gap-2 border-b px-4">
          {checked.length ? <>
            <span className="font-medium">{checked.length} selected</span>
            <button data-trigger className="inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs font-medium hover:bg-muted" onClick={() => toggle('bulk')}><Tag size={12} />Edit labels</button>
            <button className="ml-auto text-xs font-medium text-primary" onClick={() => { setChecked([]); close() }}>Clear</button>
            {open === 'bulk' && <LabelPicker {...pickerFor(checked)} className="top-11 left-4" />}
          </> : <>
            <button data-trigger title="Filter" aria-label="Filter" onClick={() => toggle('filter')} className={`${ICON_BTN} size-7 border ${active.length || open === 'filter' ? 'border-primary bg-primary/10 text-primary!' : ''}`}><Filter size={14} /></button>
            {active.length > 0 && <>
              <Chip onRemove={() => { const [f, x] = active[0]; setFilters({ ...filters, [f]: filters[f].filter((y) => y !== x) }) }}>{active[0][1]}</Chip>
              {active.length > 1 && <button data-trigger className="text-xs whitespace-nowrap text-muted-foreground hover:text-foreground" onClick={() => toggle('filter')}>+{active.length - 1} more</button>}
              <button className="text-xs font-medium text-primary" onClick={() => setFilters(NO_FILTERS)}>Clear</button>
            </>}
            {active.length ? <span className="ml-auto text-xs whitespace-nowrap text-muted-foreground">{rows.length} of {apis(NAMES.length)}</span>
              : [['bg-green-700', '1812 - Publish'], ['border-[1.5px] border-amber-500', '0 - Review'], ['border border-dashed border-foreground/60', '2 - Draft']].map(([c, t]) => <span key={t} title="Not part of this prototype" className="flex h-7 items-center gap-1.5 rounded-full border bg-muted/60 px-2.5 text-xs whitespace-nowrap"><span className={`size-2.5 rounded-full ${c}`} />{t}</span>)}
            {open === 'filter' && <FilterPop labels={labels} count={facetCount} filters={filters} setFilters={setFilters} onClose={close} />}
          </>}
        </div>

        <div className="flex-1 overflow-auto">
          {rows.map(({ name: n, Status }) => {
            const on = checked.includes(n); const id = `row:${n}`
            return (
              <div key={n} onClick={() => setSel(n)} className={`group relative flex h-10 cursor-pointer items-center gap-2 px-4 ${sel === n ? 'bg-primary/10 shadow-[inset_3px_0_0_var(--primary)]' : 'hover:bg-muted'}`}>
                {/* status dot and checkbox share one slot so names never shift */}
                <button role="checkbox" aria-checked={on} aria-label={`Select ${n}`} className="group/box grid size-5 shrink-0 place-items-center" onClick={(e) => { e.stopPropagation(); setChecked(on ? checked.filter((x) => x !== n) : [...checked, n]) }}>
                  <span title={Status} className={`size-2.5 rounded-full ${DOT[Status]} ${checked.length ? 'hidden' : 'group-hover:hidden group-focus-visible/box:hidden'}`} />
                  <span className={checked.length ? '' : 'hidden group-hover:block group-focus-visible/box:block'}><Box on={on} /></span>
                </button>
                <span className="min-w-0 flex-1 truncate" title={n}>{n}</span>
                {/* sits before the chips so chips stay flush with the right edge */}
                <button data-trigger title="Edit labels" aria-label={`Edit labels for ${n}`} className={`${ICON_BTN} size-6 ${open === id ? 'text-primary!' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'}`} onClick={(e) => { e.stopPropagation(); toggle(id) }}><Tag size={14} /></button>
                {map[n].slice(0, 1).map((l) => <Chip key={l}>{l}</Chip>)}
                {map[n].length > 1 && <span title={map[n].slice(1).join(', ')} className="text-xs text-muted-foreground">+{map[n].length - 1}</span>}
                {open === id && <LabelPicker {...pickerFor([n])} className="top-9 right-4" />}
              </div>
            )
          })}
          {!rows.length && <div className="p-8 text-center"><p className="font-medium">No APIs match these filters</p><button className="mt-1 text-xs font-medium text-primary" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button></div>}
        </div>
      </section>

      {/* detail */}
      <section className="flex min-w-0 flex-1 flex-col overflow-auto bg-muted/50 p-4">
        <div className="flex flex-1 flex-col rounded-lg border bg-background">
          <div className="flex shrink-0 items-center gap-4 border-b p-4">
            <Globe size={18} className="shrink-0 text-green-600" /><h2 className="min-w-0 flex-1 truncate text-lg font-semibold" title={sel}>{sel}</h2>
            <Placeholder title="Status and revisions" className="w-52 shrink-0 py-1.5!" />
          </div>
          <div className="flex flex-1 gap-4 p-4">
            <Placeholder title="Paths and data models" className="min-w-0 flex-1" />
            <aside className="w-[clamp(280px,24vw,444px)] shrink-0 self-start rounded-lg border text-sm">
              <div className="flex h-12 items-center gap-2 border-b px-4 font-medium"><FileText size={16} />General Details</div>
              <div className="flex flex-col gap-4 p-4">
                <Placeholder title="API metadata" className="h-32" />
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg border"><Tag size={16} /></span>
                  <div className="relative min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">Labels</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {map[sel].map((l) => <Chip key={l} onRemove={() => assign([sel], l, false)}>{l}</Chip>)}
                      <button data-trigger aria-label="Add label" onClick={() => toggle('detail')} className="inline-flex h-6 items-center gap-1 rounded-md border border-dashed px-1.5 text-xs text-muted-foreground hover:border-primary hover:text-primary"><Plus size={12} />{!map[sel].length && 'Add label'}</button>
                    </div>
                    {open === 'detail' && <LabelPicker {...pickerFor([sel])} className="top-full right-0 mt-1" />}
                  </div>
                </div>
                <Placeholder title="History, tags and usage" className="h-32" />
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  )
}

// two-pane filter: OR within a category, AND across categories
function FilterPop({ labels, count, filters, setFilters, onClose }) {
  const ref = useRef(); const [q, setQ] = useState(''); const [tab, setTab] = useState('Labels')
  useDismiss(ref, onClose)
  const facets = { Labels: labels, Status: STATUS, Team: [], Products: PRODUCTS, Partners: PARTNERS }
  const sel = filters[tab]; const opts = facets[tab].filter((o) => match(o, q))
  const total = Object.values(filters).flat().length
  return (
    <div ref={ref} className={`${POP} top-11 left-4 flex w-[420px] flex-col`}>
      <div className="flex h-72">
        <div className="w-28 shrink-0 border-r py-1">
          {Object.keys(facets).map((f) => (
            <button key={f} onClick={() => { setTab(f); setQ('') }} className={`flex h-8 w-full items-center justify-between px-3 text-left ${tab === f ? 'bg-primary/10 font-medium text-primary' : 'hover:bg-muted'}`}>
              {f}{filters[f].length > 0 && <span className="grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">{filters[f].length}</span>}
            </button>))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <SearchRow key={tab} focus q={q} setQ={setQ} placeholder={`Search ${tab.toLowerCase()}`} />
          <div className="flex-1 overflow-auto py-1">
            {opts.map((o) => <Option key={o} on={sel.includes(o)} meta={count(tab, o)} onClick={() => setFilters({ ...filters, [tab]: sel.includes(o) ? sel.filter((x) => x !== o) : [...sel, o] })}>{o}</Option>)}
            {!opts.length && <p className="px-3 py-6 text-center text-xs text-muted-foreground">{facets[tab].length ? 'No matches' : `No ${tab.toLowerCase()} available`}</p>}
          </div>
        </div>
      </div>
      <div className="flex h-11 items-center justify-between border-t px-3">
        <button disabled={!total} className="text-xs font-medium text-primary disabled:text-muted-foreground disabled:opacity-50" onClick={() => setFilters(NO_FILTERS)}>Clear all{total ? ` (${total})` : ''}</button>
        <button className="h-7 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90" onClick={onClose}>Done</button>
      </div>
    </div>
  )
}

const Warn = ({ children }) => <p className="mt-2 flex items-start gap-1.5 rounded-md bg-amber-50 px-2 py-1.5 text-xs text-amber-800"><TriangleAlert size={12} className="mt-0.5 shrink-0" />{children}</p>

// name input with cancel / confirm inside; 36px field, 26px buttons, 4px inset on every side
function NameField({ from = '', labels, used = 0, onSave, onCancel }) {
  const [v, setV] = useState(from); const name = v.trim()
  const dup = labels.some((l) => l !== from && same(l, name))
  const ok = name && !dup && name !== from
  const save = () => ok && onSave(name)
  return (
    <div className="p-2">
      <div className={`flex h-9 items-center gap-1 rounded-md border p-1 pl-2.5 ${dup ? 'border-red-600' : 'border-input focus-within:border-primary'}`}>
        <input autoFocus maxLength={30} value={v} onChange={(e) => setV(e.target.value)} placeholder="Label name" aria-label="Label name" aria-invalid={dup}
          onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { e.stopPropagation(); onCancel() } }}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        <button title="Cancel" aria-label="Cancel" className={`${ICON_BTN} size-[26px]`} onClick={onCancel}><X size={14} /></button>
        <button title={from ? 'Save' : 'Create'} aria-label={from ? 'Save' : 'Create'} disabled={!ok} onClick={save} className="grid size-[26px] shrink-0 place-items-center rounded bg-primary text-primary-foreground hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground"><Check size={14} /></button>
      </div>
      {dup && <p className="mt-1.5 px-1 text-xs text-red-600">A label with this name already exists.</p>}
      {from && used > 0 && <Warn>Renaming updates this label on {apis(used)}.</Warn>}
    </div>
  )
}

// single place to create / rename / delete labels; association happens elsewhere
function ManageLabels({ labels, count, onCreate, onRename, onDelete, onClose }) {
  const ref = useRef(); const [q, setQ] = useState(''); const [mode, setMode] = useState(null) // { type: 'new' | 'edit' | 'delete', label }
  useDismiss(ref, onClose)
  const done = () => setMode(null)
  const list = labels.filter((l) => match(l, q))
  return (
    <div ref={ref} className={`${POP} top-10 right-0 w-80`}>
      <div className="flex h-11 items-center justify-between border-b pr-2 pl-3"><span className="font-semibold">Labels</span>
        <button title="Create label" aria-label="Create label" className={`${ICON_BTN} size-7`} onClick={() => setMode({ type: 'new' })}><Plus size={16} /></button></div>
      {mode?.type === 'new' && <div className="border-b"><NameField labels={labels} onCancel={done} onSave={(l) => { onCreate(l); setQ(''); done() }} /></div>}
      {labels.length > 0 && <SearchRow q={q} setQ={setQ} placeholder="Search labels" />}
      <div className="max-h-72 overflow-auto py-1">
        {list.map((l) => {
          const n = count(l); const type = mode?.label === l && mode.type
          if (type === 'edit') return <NameField key={l} from={l} labels={labels} used={n} onCancel={done} onSave={(v) => { onRename(l, v); done() }} />
          if (type === 'delete') return (
            <div key={l} className="p-3"><p className="break-words">Delete <span className="font-semibold">{l}</span>?</p>
              {n > 0 && <Warn>This removes the label from {apis(n)}.</Warn>}
              <div className="mt-2 flex justify-end gap-2"><button className="h-7 rounded-md border px-3 text-xs font-medium hover:bg-muted" onClick={done}>Cancel</button><button className="h-7 rounded-md bg-red-600 px-3 text-xs font-medium text-white hover:bg-red-700" onClick={() => { onDelete(l); done() }}>Delete</button></div>
            </div>)
          return (
            <div key={l} className="group flex h-9 items-center gap-2 pr-2 pl-3 hover:bg-muted"><span className="min-w-0 flex-1 truncate" title={l}>{l}</span>
              {/* count and actions share one right-aligned slot */}
              <div className="grid shrink-0 items-center justify-items-end *:[grid-area:1/1]">
                <span className="pr-1 text-xs text-muted-foreground tabular-nums group-focus-within:invisible group-hover:invisible">{apis(n)}</span>
                <span className="flex opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">
                  <button title="Rename" aria-label={`Rename ${l}`} className={`${ICON_BTN} size-7 hover:bg-background!`} onClick={() => setMode({ type: 'edit', label: l })}><Pencil size={14} /></button>
                  <button title="Delete" aria-label={`Delete ${l}`} className={`${ICON_BTN} size-7 text-red-600! hover:bg-background!`} onClick={() => setMode({ type: 'delete', label: l })}><Trash2 size={14} /></button>
                </span>
              </div>
            </div>)
        })}
        {!list.length && labels.length > 0 && <p className="px-3 py-4 text-center text-xs text-muted-foreground">No matching labels</p>}
        {!labels.length && mode?.type !== 'new' && <div className="px-4 py-6 text-center"><p className="font-medium">No labels yet</p><p className="mt-1 text-xs text-muted-foreground">Create a label, then add it to your APIs.</p><button className="mt-3 h-7 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground" onClick={() => setMode({ type: 'new' })}>Create label</button></div>}
      </div>
    </div>
  )
}
