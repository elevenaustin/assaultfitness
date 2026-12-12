import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { AFLogoMark, BrandWordmark } from './Navbar'

const SESSION_TOKEN_KEY = 'af_admin_session_token'

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'joined', label: 'Joined' },
  { value: 'archived', label: 'Archived' },
]

function formatDateTime(iso) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso || ''
  }
}

function buildAdminWhatsAppReply(item) {
  const digits = String(item.phone || '').replace(/\D/g, '')
  const target = digits.length === 10 ? `91${digits}` : digits
  const first = String(item.fullName || '').trim().split(' ')[0] || 'there'
  const text = `Hi ${first}, thanks for reaching out to Assault Fitness Sangrur (${item.id}) regarding ${item.goal}. Here are our membership plan details — when would you like to visit or connect?`
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`
}

function escapeCsvCell(value) {
  const str = String(value ?? '')
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export default function AdminPanel() {
  const [token, setToken] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_TOKEN_KEY) || ''
    } catch {
      return ''
    }
  })

  const [code, setCode] = useState('')
  const [showCode, setShowCode] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authenticating, setAuthenticating] = useState(false)

  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [confirmDeleteId, setConfirmDeleteId] = useState('')

  const lockPanel = useCallback(() => {
    setToken('')
    setEnquiries([])
    setCode('')
    setAuthError('')
    try {
      sessionStorage.removeItem(SESSION_TOKEN_KEY)
    } catch {
      // Ignore storage errors.
    }
  }, [])

  const fetchEnquiries = useCallback(
    async (activeToken) => {
      if (!activeToken) return
      setLoading(true)
      setLoadError('')
      try {
        const res = await fetch('/api/admin/enquiries', {
          headers: { Authorization: `Bearer ${activeToken}` },
        })
        if (res.status === 401) {
          lockPanel()
          setAuthError('Session expired. Enter activation code again.')
          return
        }
        const data = await res.json()
        if (!res.ok) {
          setLoadError(data?.error || 'Could not load enquiries.')
          return
        }
        setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : [])
      } catch {
        setLoadError('Backend server is unreachable. Start the Node server to sync live enquiries.')
      } finally {
        setLoading(false)
      }
    },
    [lockPanel],
  )

  useEffect(() => {
    if (token) {
      fetchEnquiries(token)
    }
  }, [token, fetchEnquiries])

  const handleUnlock = async (e) => {
    e.preventDefault()
    if (!code.trim()) {
      setAuthError('Enter your activation code.')
      return
    }

    setAuthenticating(true)
    setAuthError('')
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim() }),
      })
      const data = await res.json()
      if (!res.ok || !data?.token) {
        setAuthError(data?.error || 'Invalid activation code.')
        return
      }
      try {
        sessionStorage.setItem(SESSION_TOKEN_KEY, data.token)
      } catch {
        // Ignore storage errors.
      }
      setToken(data.token)
      setCode('')
    } catch {
      setAuthError('Could not reach authentication server.')
    } finally {
      setAuthenticating(false)
    }
  }

  const handleStatusChange = async (id, nextStatus) => {
    setEnquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
    )
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      })
      if (res.status === 401) {
        lockPanel()
        return
      }
      if (!res.ok) {
        fetchEnquiries(token)
      }
    } catch {
      fetchEnquiries(token)
    }
  }

  const handleDelete = async (id) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id)
      return
    }

    setConfirmDeleteId('')
    setEnquiries((prev) => prev.filter((item) => item.id !== id))
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.status === 401) {
        lockPanel()
        return
      }
      if (!res.ok) {
        fetchEnquiries(token)
      }
    } catch {
      fetchEnquiries(token)
    }
  }

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return enquiries.filter((item) => {
      if (statusFilter !== 'all' && (item.status || 'new') !== statusFilter) {
        return false
      }
      if (typeFilter !== 'all' && item.mode !== typeFilter) {
        return false
      }
      if (!q) return true
      return [item.id, item.fullName, item.phone, item.goal, item.notes]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    })
  }, [enquiries, searchQuery, statusFilter, typeFilter])

  const stats = useMemo(() => {
    const total = enquiries.length
    const plans = enquiries.filter((i) => i.mode === 'plans').length
    const general = enquiries.filter((i) => i.mode === 'general').length
    const pending = enquiries.filter((i) => (i.status || 'new') === 'new').length
    return { total, plans, general, pending }
  }, [enquiries])

  const exportCsv = () => {
    const headers = [
      'Ref ID',
      'Submitted At',
      'Status',
      'Request Type',
      'Full Name',
      'Phone',
      'Goal',
      'Preferred Slot',
      'Notes',
    ]
    const rows = filteredEnquiries.map((item) =>
      [
        item.id,
        item.createdAt,
        item.status || 'new',
        item.type,
        item.fullName,
        item.phone,
        item.goal,
        item.timeWindow,
        item.notes || '',
      ]
        .map(escapeCsvCell)
        .join(','),
    )
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `assault-fitness-enquiries-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col justify-between px-6 py-10">
        <div className="mx-auto w-full max-w-6xl flex items-center justify-between">
          <a href="/" className="flex items-center gap-3 group">
            <AFLogoMark className="h-9 w-9" />
            <BrandWordmark />
          </a>
          <a
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-white/55 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Site
          </a>
        </div>

        <div className="mx-auto w-full max-w-md py-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3.5 py-1.5 mb-6">
            <Lock className="h-3 w-3 text-white" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/75">
              Restricted · /admin2026
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Admin{' '}
            <span className="font-serif italic font-normal text-[1.08em]">
              access.
            </span>
          </h1>
          <p className="mt-3 text-sm font-light text-white/60">
            Enter your activation code to view and manage registered Assault
            Fitness enquiries.
          </p>

          <form onSubmit={handleUnlock} className="mt-8 space-y-6">
            <div>
              <label
                htmlFor="admin-activation-code"
                className="block font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 mb-2"
              >
                Activation Code
              </label>
              <div className="relative">
                <input
                  id="admin-activation-code"
                  type={showCode ? 'text' : 'password'}
                  autoFocus
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter activation code"
                  className="w-full border-b border-white/25 bg-transparent py-3.5 pr-10 font-mono text-base tracking-[0.16em] text-white placeholder:tracking-normal placeholder:font-sans placeholder:text-white/25 focus:border-white focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowCode((s) => !s)}
                  aria-label={showCode ? 'Hide activation code' : 'Show activation code'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-white/45 hover:text-white cursor-pointer"
                >
                  {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p role="alert" className="font-mono text-xs text-white/85">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authenticating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-4 font-display text-xs font-semibold uppercase tracking-[0.14em] text-black transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              {authenticating ? 'Verifying...' : 'Unlock Admin Panel'}
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        <div className="mx-auto w-full max-w-6xl font-mono text-[10px] uppercase tracking-[0.2em] text-white/30">
          Assault Fitness · Sangrur Enquiry Desk
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Top Admin Header */}
      <header className="border-b border-white/15 bg-black">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 sm:px-10 py-5">
          <div className="flex items-center gap-4">
            <a href="/" className="flex items-center gap-3">
              <AFLogoMark className="h-9 w-9" />
              <BrandWordmark />
            </a>
            <span className="hidden sm:inline-block rounded-full border border-white/20 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">
              Admin · /admin2026
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => fetchEnquiries(token)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-white/80 hover:border-white hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button
              type="button"
              onClick={exportCsv}
              disabled={filteredEnquiries.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-white/80 hover:border-white hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>

            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-white/80 hover:border-white hover:text-white transition-colors"
            >
              Site
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={lockPanel}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-black hover:opacity-90 transition-opacity cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 sm:px-10 py-10">
        {/* Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total Registered', value: stats.total },
            { label: 'Plan Requests', value: stats.plans },
            { label: 'General Enquiries', value: stats.general },
            { label: 'New / Pending', value: stats.pending },
          ].map((metric) => (
            <div
              key={metric.label}
              className="border border-white/15 bg-black p-5 sm:p-6"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
                {metric.label}
              </div>
              <div className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/15">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, ref ID, or goal..."
              className="w-full border-b border-white/20 bg-transparent py-2.5 pl-7 pr-3 text-sm text-white placeholder:text-white/30 focus:border-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['all', 'new', 'contacted', 'joined', 'archived'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-black font-medium'
                    : 'border border-white/20 text-white/65 hover:border-white/50 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}

            <select
              aria-label="Filter by request type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-full border border-white/20 bg-black px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-white focus:border-white focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="plans">Plan Requests</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>

        {loadError && (
          <div className="mt-6 border border-white/30 p-4 font-mono text-xs text-white/85">
            {loadError}
          </div>
        )}

        {/* Registered Enquiries List */}
        {loading && enquiries.length === 0 ? (
          <div className="py-20 text-center font-mono text-xs uppercase tracking-[0.2em] text-white/45">
            Loading enquiries...
          </div>
        ) : filteredEnquiries.length === 0 ? (
          <div className="py-20 text-center border-b border-white/10">
            <p className="font-display text-xl font-semibold text-white/80">
              No enquiries match this view yet.
            </p>
            <p className="mt-2 text-sm text-white/45">
              Submissions from &ldquo;Unlock Membership Plan Details&rdquo; and
              &ldquo;General Enquiry&rdquo; appear here immediately.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/12 border-b border-white/12">
            {filteredEnquiries.map((item) => {
              const currentStatus = item.status || 'new'
              return (
                <div
                  key={item.id}
                  className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs text-white/50">
                        {item.id}
                      </span>
                      <span className="rounded-full border border-white/20 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/80">
                        {item.mode === 'general' ? 'General Enquiry' : 'Plan Access'}
                      </span>
                      <span className="font-mono text-[11px] text-white/40">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                      <h2 className="font-display text-xl font-bold text-white">
                        {item.fullName}
                      </h2>
                      <a
                        href={`tel:${item.phone}`}
                        className="inline-flex items-center gap-1.5 font-mono text-sm text-white/80 hover:text-white hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {item.phone}
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/60">
                      <span>Focus: {item.goal}</span>
                      <span className="text-white/25">·</span>
                      <span>Slot: {item.timeWindow}</span>
                    </div>

                    {item.notes && (
                      <p className="text-sm font-light text-white/75 pt-1">
                        &ldquo;{item.notes}&rdquo;
                      </p>
                    )}
                  </div>

                  {/* Row Actions */}
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildAdminWhatsAppReply(item)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-black hover:opacity-90 transition-opacity"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>

                    <select
                      aria-label={`Status for ${item.fullName}`}
                      value={currentStatus}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      className="rounded-full border border-white/25 bg-black px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-white focus:border-white focus:outline-none cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-black">
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        confirmDeleteId === item.id
                          ? 'border-white bg-white text-black font-medium'
                          : 'border-white/20 text-white/55 hover:border-white hover:text-white'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {confirmDeleteId === item.id ? 'Confirm' : 'Delete'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
