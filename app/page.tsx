'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FiLoader, FiX, FiRefreshCw, FiSearch, FiChevronRight, FiFileText, FiArrowLeft, FiAlertCircle, FiCheck } from 'react-icons/fi'

// ── Constants ──
const AGENT_ID = '698b75169146b00259eb7f7d'
const AGENT_NAME = 'Notion Reader Agent'

// ── TypeScript Interfaces ──
interface NotionPage {
  page_id: string
  title: string
  created_time: string
  last_edited_time: string
  parent: string
  content: string
}

interface AgentResponseData {
  status: string
  result: {
    summary: string
    data: {
      total_pages: number
      workspace: string
    }
    items: NotionPage[]
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

// ── Theme Variables ──
const THEME_VARS = {
  '--background': '0 0% 100%',
  '--foreground': '0 0% 9%',
  '--card': '0 0% 99%',
  '--card-foreground': '0 0% 9%',
  '--popover': '0 0% 99%',
  '--popover-foreground': '0 0% 9%',
  '--primary': '0 0% 9%',
  '--primary-foreground': '0 0% 98%',
  '--secondary': '0 0% 96%',
  '--secondary-foreground': '0 0% 9%',
  '--muted': '0 0% 94%',
  '--muted-foreground': '0 0% 45%',
  '--accent': '0 0% 92%',
  '--accent-foreground': '0 0% 9%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 98%',
  '--border': '0 0% 90%',
  '--input': '0 0% 85%',
  '--ring': '0 0% 9%',
  '--radius': '0.875rem',
} as React.CSSProperties

// ── Sample Data ──
const SAMPLE_PAGES: NotionPage[] = [
  {
    page_id: 'sample-1',
    title: 'Q1 2024 Product Roadmap',
    created_time: '2024-01-15T09:30:00Z',
    last_edited_time: '2026-02-10T08:00:00Z',
    parent: 'Product Team',
    content: '## Q1 2024 Product Roadmap\n\nThis document outlines our product priorities for Q1 2024.\n\n### Key Objectives\n- Launch new dashboard analytics\n- Improve onboarding flow\n- Reduce page load times by 40%\n\n### Timeline\n| Milestone | Date | Status |\n|-----------|------|--------|\n| Design Review | Jan 20 | Complete |\n| Dev Sprint 1 | Feb 1 | In Progress |\n| Beta Launch | Mar 1 | Planned |\n\n### Notes\nWe need to coordinate with the design team on the new analytics components. The current prototype has received positive feedback from stakeholders.',
  },
  {
    page_id: 'sample-2',
    title: 'Engineering Team Meeting Notes',
    created_time: '2024-02-01T14:00:00Z',
    last_edited_time: '2026-02-09T22:00:00Z',
    parent: 'Engineering',
    content: '## Engineering Team Meeting\n\n**Date:** February 1, 2024\n**Attendees:** Sarah, Mike, Jordan, Alex\n\n### Agenda\n1. Sprint retrospective\n2. Technical debt review\n3. New architecture proposal\n\n### Discussion Points\n- **Sprint Review:** Completed 85% of planned stories. Two bugs carried over to next sprint.\n- **Tech Debt:** Identified 3 critical areas needing refactoring.\n- **Architecture:** Jordan presented the new microservices proposal.\n\n### Action Items\n- [ ] Sarah: Write RFC for auth service migration\n- [ ] Mike: Benchmark database queries\n- [ ] Alex: Update CI/CD pipeline',
  },
  {
    page_id: 'sample-3',
    title: 'Brand Guidelines 2024',
    created_time: '2024-01-05T11:00:00Z',
    last_edited_time: '2024-01-28T16:45:00Z',
    parent: 'Design',
    content: '## Brand Guidelines 2024\n\n### Typography\n- **Headings:** Inter Bold\n- **Body:** Inter Regular\n- **Code:** JetBrains Mono\n\n### Color Palette\n- Primary: #1a1a1a\n- Secondary: #6366f1\n- Accent: #f59e0b\n- Background: #fafafa\n\n### Logo Usage\nThe logo should always maintain a minimum padding of 24px. Never stretch or distort the logo. Use the monochrome version on dark backgrounds.\n\n### Voice & Tone\nProfessional yet approachable. Clear and concise. Avoid jargon when possible.',
  },
  {
    page_id: 'sample-4',
    title: 'API Documentation v2',
    created_time: '2024-01-20T08:00:00Z',
    last_edited_time: '2024-02-05T10:30:00Z',
    parent: 'Engineering',
    content: '## API Documentation v2\n\n### Authentication\nAll API requests require a Bearer token in the Authorization header.\n\n```\nAuthorization: Bearer <your-api-key>\n```\n\n### Endpoints\n\n#### GET /api/users\nReturns a list of all users.\n\n**Parameters:**\n- `limit` (optional): Number of results (default: 20)\n- `offset` (optional): Pagination offset\n\n#### POST /api/users\nCreates a new user.\n\n**Body:**\n```json\n{\n  "name": "string",\n  "email": "string",\n  "role": "admin" | "user"\n}\n```\n\n### Rate Limiting\n- 100 requests per minute per API key\n- 429 status code when exceeded',
  },
  {
    page_id: 'sample-5',
    title: 'Weekly Standup Template',
    created_time: '2024-01-10T07:00:00Z',
    last_edited_time: '2024-02-08T09:00:00Z',
    parent: 'Product Team',
    content: '## Weekly Standup Template\n\n### What was accomplished this week?\n- List completed tasks\n- Highlight key achievements\n\n### What is planned for next week?\n- Priority items\n- Dependencies or blockers\n\n### Blockers or concerns?\n- Technical issues\n- Resource constraints\n- External dependencies\n\n### Team Health Check\nRate 1-5:\n- Workload: ___\n- Collaboration: ___\n- Clarity of goals: ___',
  },
]

// ── Markdown Renderer ──
function MarkdownRenderer({ content }: { content: string }) {
  const lines = (content ?? '').split('\n')

  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim()

        if (trimmed.startsWith('### ')) {
          return <h3 key={i} className="text-base font-semibold text-foreground mt-4 mb-1 tracking-tight">{trimmed.slice(4)}</h3>
        }
        if (trimmed.startsWith('## ')) {
          return <h2 key={i} className="text-lg font-semibold text-foreground mt-5 mb-2 tracking-tight">{trimmed.slice(3)}</h2>
        }
        if (trimmed.startsWith('# ')) {
          return <h1 key={i} className="text-xl font-bold text-foreground mt-5 mb-2 tracking-tight">{trimmed.slice(2)}</h1>
        }
        if (trimmed.startsWith('- [ ] ')) {
          return (
            <div key={i} className="flex items-start gap-2 ml-2">
              <div className="w-4 h-4 mt-0.5 border border-border rounded flex-shrink-0" />
              <span className="text-foreground">{renderInlineFormatting(trimmed.slice(6))}</span>
            </div>
          )
        }
        if (trimmed.startsWith('- [x] ') || trimmed.startsWith('- [X] ')) {
          return (
            <div key={i} className="flex items-start gap-2 ml-2">
              <div className="w-4 h-4 mt-0.5 bg-primary rounded flex items-center justify-center flex-shrink-0">
                <FiCheck className="text-primary-foreground" size={12} />
              </div>
              <span className="text-foreground line-through opacity-60">{renderInlineFormatting(trimmed.slice(6))}</span>
            </div>
          )
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={i} className="flex items-start gap-2 ml-2">
              <span className="text-muted-foreground mt-1.5 text-[6px]">&#9679;</span>
              <span className="text-foreground">{renderInlineFormatting(trimmed.slice(2))}</span>
            </div>
          )
        }
        if (/^\d+\.\s/.test(trimmed)) {
          const match = trimmed.match(/^(\d+)\.\s(.*)/)
          if (match) {
            return (
              <div key={i} className="flex items-start gap-2 ml-2">
                <span className="text-muted-foreground font-medium min-w-[1.25rem]">{match[1]}.</span>
                <span className="text-foreground">{renderInlineFormatting(match[2])}</span>
              </div>
            )
          }
        }
        if (trimmed.startsWith('```')) {
          return <div key={i} className="border-l-2 border-border" />
        }
        if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
          if (trimmed.replace(/[|\-\s]/g, '') === '') return <Separator key={i} className="my-1 opacity-50" />
          const cells = trimmed.split('|').filter(c => c.trim() !== '')
          return (
            <div key={i} className="flex gap-2 text-xs">
              {cells.map((cell, ci) => (
                <span key={ci} className="flex-1 px-2 py-1 bg-muted/50 rounded text-foreground">{renderInlineFormatting(cell.trim())}</span>
              ))}
            </div>
          )
        }
        if (trimmed === '---' || trimmed === '***') {
          return <Separator key={i} className="my-3" />
        }
        if (trimmed === '') {
          return <div key={i} className="h-1" />
        }

        return <p key={i} className="text-foreground">{renderInlineFormatting(trimmed)}</p>
      })}
    </div>
  )
}

function renderInlineFormatting(text: string): React.ReactNode {
  const parts: React.ReactNode[] = []
  let remaining = text
  let keyIndex = 0

  while (remaining.length > 0) {
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/)
    const codeMatch = remaining.match(/`([^`]+)`/)

    let firstMatch: { type: string; index: number; full: string; content: string } | null = null

    if (boldMatch && boldMatch.index !== undefined) {
      firstMatch = { type: 'bold', index: boldMatch.index, full: boldMatch[0], content: boldMatch[1] }
    }
    if (codeMatch && codeMatch.index !== undefined) {
      if (!firstMatch || codeMatch.index < firstMatch.index) {
        firstMatch = { type: 'code', index: codeMatch.index, full: codeMatch[0], content: codeMatch[1] }
      }
    }

    if (firstMatch) {
      if (firstMatch.index > 0) {
        parts.push(<span key={keyIndex++}>{remaining.slice(0, firstMatch.index)}</span>)
      }
      if (firstMatch.type === 'bold') {
        parts.push(<strong key={keyIndex++} className="font-semibold">{firstMatch.content}</strong>)
      } else {
        parts.push(<code key={keyIndex++} className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">{firstMatch.content}</code>)
      }
      remaining = remaining.slice(firstMatch.index + firstMatch.full.length)
    } else {
      parts.push(<span key={keyIndex++}>{remaining}</span>)
      break
    }
  }

  return <>{parts}</>
}

// ── Date Helpers ──
function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return 'Unknown'
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return 'Unknown'
  }
}

function formatDateTime(dateStr: string | undefined): string {
  if (!dateStr) return 'Unknown'
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  } catch {
    return 'Unknown'
  }
}

function timeAgo(dateStr: string | undefined, nowMs: number): string {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr).getTime()
    const diff = nowMs - d
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    if (hours < 1) return 'Just now'
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return formatDate(dateStr)
  } catch {
    return ''
  }
}

function isRecentlyEdited(dateStr: string | undefined, nowMs: number): boolean {
  if (!dateStr) return false
  try {
    const d = new Date(dateStr).getTime()
    return (nowMs - d) < 24 * 60 * 60 * 1000
  } catch {
    return false
  }
}

// ── Skeleton Loader ──
function SkeletonCard() {
  return (
    <Card className="bg-card/75 backdrop-blur-[16px] border-border/50 shadow-sm">
      <CardContent className="p-5">
        <div className="animate-pulse space-y-3">
          <div className="h-5 bg-muted rounded w-3/4" />
          <div className="flex gap-3">
            <div className="h-3 bg-muted rounded w-20" />
            <div className="h-3 bg-muted rounded w-24" />
          </div>
          <div className="space-y-2">
            <div className="h-3 bg-muted rounded w-full" />
            <div className="h-3 bg-muted rounded w-5/6" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ── Detail Panel ──
function DetailPanel({ page, onClose, nowMs }: { page: NotionPage; onClose: () => void; nowMs: number }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-foreground/10 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-background border-l border-border shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <button onClick={onClose} className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm">
            <FiArrowLeft size={16} />
            <span>Back</span>
          </button>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
            <FiX size={16} className="text-muted-foreground" />
          </button>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-6 space-y-6">
            <div>
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 rounded-lg bg-muted flex-shrink-0 mt-0.5">
                  <FiFileText size={20} className="text-foreground" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold text-foreground tracking-tight leading-tight">{page?.title ?? 'Untitled'}</h2>
                  {isRecentlyEdited(page?.last_edited_time, nowMs) && (
                    <Badge variant="secondary" className="mt-2 text-xs font-medium">Recently updated</Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-xl">
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Parent</p>
                  <p className="text-sm font-medium text-foreground">{page?.parent ?? 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Created</p>
                  <p className="text-sm font-medium text-foreground">{formatDateTime(page?.created_time)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Last Edited</p>
                  <p className="text-sm font-medium text-foreground">{formatDateTime(page?.last_edited_time)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Edited</p>
                  <p className="text-sm font-medium text-foreground">{timeAgo(page?.last_edited_time, nowMs)}</p>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-3">Content</h3>
              <div className="prose-sm">
                <MarkdownRenderer content={page?.content ?? ''} />
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}

// ── Main Export ──
export default function Home() {
  const [pages, setPages] = useState<NotionPage[]>([])
  const [workspace, setWorkspace] = useState<string>('')
  const [summary, setSummary] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'last_edited' | 'alphabetical' | 'created'>('last_edited')
  const [filterParent, setFilterParent] = useState<string>('all')
  const [selectedPage, setSelectedPage] = useState<NotionPage | null>(null)
  const [sampleDataOn, setSampleDataOn] = useState(false)
  const [lastSynced, setLastSynced] = useState<string>('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(0)

  useEffect(() => {
    setNowMs(Date.now())
    const interval = setInterval(() => setNowMs(Date.now()), 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (sampleDataOn) {
      setPages(SAMPLE_PAGES)
      setWorkspace('My Workspace')
      setSummary('Loaded 5 sample pages from your Notion workspace.')
      setError(null)
    } else {
      if (pages === SAMPLE_PAGES) {
        setPages([])
        setWorkspace('')
        setSummary('')
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sampleDataOn])

  const syncPages = useCallback(async () => {
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent('Fetch all my Notion pages with their titles, metadata, and content', AGENT_ID)

      if (result?.success) {
        const resp = result?.response
        let parsed: AgentResponseData | null = null

        if (resp?.result && typeof resp.result === 'object') {
          parsed = {
            status: resp?.status ?? 'success',
            result: {
              summary: resp?.result?.summary ?? '',
              data: {
                total_pages: resp?.result?.data?.total_pages ?? 0,
                workspace: resp?.result?.data?.workspace ?? '',
              },
              items: Array.isArray(resp?.result?.items) ? resp.result.items : [],
            },
            metadata: {
              agent_name: resp?.metadata?.agent_name ?? '',
              timestamp: resp?.metadata?.timestamp ?? '',
            },
          }
        }

        if (!parsed && typeof resp?.result === 'string') {
          try {
            const jsonParsed = JSON.parse(resp.result)
            parsed = {
              status: jsonParsed?.status ?? 'success',
              result: {
                summary: jsonParsed?.result?.summary ?? jsonParsed?.summary ?? '',
                data: {
                  total_pages: jsonParsed?.result?.data?.total_pages ?? 0,
                  workspace: jsonParsed?.result?.data?.workspace ?? '',
                },
                items: Array.isArray(jsonParsed?.result?.items) ? jsonParsed.result.items : (Array.isArray(jsonParsed?.items) ? jsonParsed.items : []),
              },
              metadata: {
                agent_name: jsonParsed?.metadata?.agent_name ?? '',
                timestamp: jsonParsed?.metadata?.timestamp ?? '',
              },
            }
          } catch {
            setSummary(typeof resp?.result === 'string' ? resp.result : 'Response received.')
            setPages([])
          }
        }

        if (parsed) {
          const items = Array.isArray(parsed?.result?.items) ? parsed.result.items : []
          setPages(items)
          setWorkspace(parsed?.result?.data?.workspace ?? '')
          setSummary(parsed?.result?.summary ?? '')

          if (parsed?.status === 'error' && items.length === 0) {
            setError(parsed?.result?.summary ?? 'An error occurred while fetching pages.')
          }
        }

        setLastSynced(new Date().toISOString())
      } else {
        setError(result?.error ?? 'Failed to sync pages. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [])

  const parentPages = useMemo(() => {
    const parents = new Set<string>()
    if (Array.isArray(pages)) {
      pages.forEach(p => {
        if (p?.parent) parents.add(p.parent)
      })
    }
    return Array.from(parents).sort()
  }, [pages])

  const filteredAndSortedPages = useMemo(() => {
    let result = Array.isArray(pages) ? [...pages] : []

    if (filterParent !== 'all') {
      result = result.filter(p => p?.parent === filterParent)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(p =>
        (p?.title ?? '').toLowerCase().includes(q) ||
        (p?.content ?? '').toLowerCase().includes(q) ||
        (p?.parent ?? '').toLowerCase().includes(q)
      )
    }

    result.sort((a, b) => {
      if (sortBy === 'last_edited') {
        return new Date(b?.last_edited_time ?? 0).getTime() - new Date(a?.last_edited_time ?? 0).getTime()
      }
      if (sortBy === 'alphabetical') {
        return (a?.title ?? '').localeCompare(b?.title ?? '')
      }
      if (sortBy === 'created') {
        return new Date(b?.created_time ?? 0).getTime() - new Date(a?.created_time ?? 0).getTime()
      }
      return 0
    })

    return result
  }, [pages, filterParent, searchQuery, sortBy])

  const totalPages = Array.isArray(pages) ? pages.length : 0
  const displayedPages = filteredAndSortedPages.length
  const hasPages = totalPages > 0

  function getPreview(content: string | undefined): string {
    if (!content) return 'No content available'
    const lines = content.split('\n').filter(l => {
      const t = l.trim()
      return t.length > 0 && !t.startsWith('#') && !t.startsWith('|') && !t.startsWith('---') && !t.startsWith('```')
    })
    const text = lines.slice(0, 2).join(' ').replace(/\*\*/g, '').replace(/`/g, '').replace(/\[.*?\]\(.*?\)/g, '').trim()
    if (text.length > 140) return text.slice(0, 140) + '...'
    return text || 'No content preview available'
  }

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
      <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, hsl(0 0% 99%) 0%, hsl(210 10% 98%) 35%, hsl(0 0% 98%) 70%, hsl(220 8% 99%) 100%)' }}>

        {/* ── Header ── */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-[16px] border-b border-border/60">
          <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary">
                <FiFileText size={20} className="text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-foreground">Notion Pages</h1>
                {workspace && <p className="text-xs text-muted-foreground">{workspace}</p>}
              </div>
            </div>

            <div className="flex items-center gap-4">
              {lastSynced && (
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  Last synced: {formatDateTime(lastSynced)}
                </span>
              )}

              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleDataOn} onCheckedChange={setSampleDataOn} />
              </div>

              <Button onClick={syncPages} disabled={loading} className="gap-2 shadow-sm">
                {loading ? <FiLoader size={16} className="animate-spin" /> : <FiRefreshCw size={16} />}
                <span className="hidden sm:inline">Sync Pages</span>
              </Button>
            </div>
          </div>
        </header>

        {/* ── Main Layout ── */}
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex gap-6">

            {/* ── Sidebar ── */}
            <aside className="hidden lg:block w-64 flex-shrink-0 space-y-5">
              {/* Page Count */}
              <Card className="bg-card/75 backdrop-blur-[16px] border-border/50 shadow-sm">
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Pages</p>
                  <p className="text-3xl font-bold tracking-tight text-foreground">{totalPages}</p>
                  {displayedPages !== totalPages && (
                    <p className="text-xs text-muted-foreground mt-1">{displayedPages} matching filters</p>
                  )}
                  {summary && <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{summary}</p>}
                </CardContent>
              </Card>

              {/* Filters */}
              <Card className="bg-card/75 backdrop-blur-[16px] border-border/50 shadow-sm">
                <CardContent className="p-5 space-y-4">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Filters</p>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Parent Page</Label>
                    <Select value={filterParent} onValueChange={setFilterParent}>
                      <SelectTrigger className="h-9 text-sm bg-background border-border/60">
                        <SelectValue placeholder="All pages" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All pages</SelectItem>
                        {parentPages.map(p => (
                          <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Sort By</Label>
                    <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'last_edited' | 'alphabetical' | 'created')}>
                      <SelectTrigger className="h-9 text-sm bg-background border-border/60">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="last_edited">Last Edited</SelectItem>
                        <SelectItem value="alphabetical">Alphabetical</SelectItem>
                        <SelectItem value="created">Creation Date</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {filterParent !== 'all' && (
                    <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground" onClick={() => setFilterParent('all')}>
                      Clear filters
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Parent Breakdown */}
              {hasPages && parentPages.length > 0 && (
                <Card className="bg-card/75 backdrop-blur-[16px] border-border/50 shadow-sm">
                  <CardContent className="p-5 space-y-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">By Location</p>
                    {parentPages.map(parent => {
                      const count = Array.isArray(pages) ? pages.filter(p => p?.parent === parent).length : 0
                      return (
                        <button
                          key={parent}
                          onClick={() => setFilterParent(parent === filterParent ? 'all' : parent)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${filterParent === parent ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-foreground'}`}
                        >
                          <span className="truncate">{parent}</span>
                          <Badge variant={filterParent === parent ? 'outline' : 'secondary'} className={`text-xs ml-2 ${filterParent === parent ? 'border-primary-foreground/30 text-primary-foreground' : ''}`}>{count}</Badge>
                        </button>
                      )
                    })}
                  </CardContent>
                </Card>
              )}
            </aside>

            {/* ── Main Content ── */}
            <main className="flex-1 min-w-0 space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <FiSearch size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search pages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 bg-card/75 backdrop-blur-[16px] border-border/50 shadow-sm text-sm"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-muted rounded-md transition-colors">
                    <FiX size={14} className="text-muted-foreground" />
                  </button>
                )}
              </div>

              {/* Mobile filters */}
              <div className="flex gap-3 lg:hidden">
                <Select value={filterParent} onValueChange={setFilterParent}>
                  <SelectTrigger className="h-9 text-xs bg-card/75 border-border/50 flex-1">
                    <SelectValue placeholder="Filter by parent" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All pages</SelectItem>
                    {parentPages.map(p => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'last_edited' | 'alphabetical' | 'created')}>
                  <SelectTrigger className="h-9 text-xs bg-card/75 border-border/50 flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="last_edited">Last Edited</SelectItem>
                    <SelectItem value="alphabetical">Alphabetical</SelectItem>
                    <SelectItem value="created">Created</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Error Message */}
              {error && (
                <Card className="border-destructive/30 bg-destructive/5">
                  <CardContent className="p-4 flex items-start gap-3">
                    <FiAlertCircle size={20} className="text-destructive flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Sync Issue</p>
                      <p className="text-sm text-muted-foreground mt-0.5">{error}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Loading State */}
              {loading && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FiLoader size={16} className="animate-spin" />
                    <span>Syncing your Notion pages...</span>
                  </div>
                  {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
                </div>
              )}

              {/* Empty State */}
              {!loading && !hasPages && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="p-4 rounded-2xl bg-muted/60 mb-5">
                    <FiFileText size={40} className="text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">No pages loaded</h3>
                  <p className="text-sm text-muted-foreground max-w-sm leading-relaxed mb-6">
                    Click Sync Pages to fetch your Notion pages, or toggle Sample Data to explore the interface.
                  </p>
                  <Button onClick={syncPages} disabled={loading} className="gap-2">
                    <FiRefreshCw size={16} />
                    Sync Pages
                  </Button>
                </div>
              )}

              {/* No Results */}
              {!loading && hasPages && displayedPages === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <FiSearch size={32} className="text-muted-foreground mb-3" />
                  <h3 className="text-base font-semibold text-foreground mb-1">No pages found</h3>
                  <p className="text-sm text-muted-foreground">Try adjusting your search or filters.</p>
                </div>
              )}

              {/* Page Cards */}
              {!loading && displayedPages > 0 && (
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    {displayedPages} page{displayedPages !== 1 ? 's' : ''}
                    {searchQuery && ` matching "${searchQuery}"`}
                  </p>
                  <ScrollArea className="h-[calc(100vh-220px)]">
                    <div className="space-y-3 pr-2">
                      {filteredAndSortedPages.map((page, idx) => (
                        <Card
                          key={page?.page_id ?? `page-${idx}`}
                          className="bg-card/75 backdrop-blur-[16px] border-border/50 shadow-sm hover:shadow-md hover:border-border transition-all duration-200 cursor-pointer group"
                          onClick={() => setSelectedPage(page)}
                        >
                          <CardContent className="p-5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 mb-1.5">
                                  <FiFileText size={16} className="text-muted-foreground flex-shrink-0 group-hover:text-foreground transition-colors" />
                                  <h3 className="text-sm font-semibold text-foreground tracking-tight truncate group-hover:text-foreground/90 transition-colors">
                                    {page?.title ?? 'Untitled'}
                                  </h3>
                                  {isRecentlyEdited(page?.last_edited_time, nowMs) && (
                                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-medium flex-shrink-0">Updated</Badge>
                                  )}
                                </div>

                                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2.5">
                                  <span className="flex items-center gap-1">
                                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />
                                    {page?.parent ?? 'Unknown'}
                                  </span>
                                  <span>{timeAgo(page?.last_edited_time, nowMs)}</span>
                                </div>

                                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                                  {getPreview(page?.content)}
                                </p>
                              </div>

                              <FiChevronRight size={16} className="text-muted-foreground/40 flex-shrink-0 mt-1 group-hover:text-muted-foreground transition-colors" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </main>
          </div>
        </div>

        {/* ── Agent Info Footer ── */}
        <div className="max-w-[1400px] mx-auto px-6 pb-6">
          <Card className="bg-card/75 backdrop-blur-[16px] border-border/50 shadow-sm">
            <CardContent className="px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-xs font-medium text-foreground">{AGENT_NAME}</span>
                </div>
                <Separator orientation="vertical" className="h-4" />
                <span className="text-xs text-muted-foreground">
                  Fetches and reads pages from your connected Notion workspace
                </span>
              </div>
              <Badge variant="outline" className="text-[10px] text-muted-foreground border-border/60">
                {activeAgentId ? 'Active' : 'Idle'}
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* ── Detail Panel ── */}
        {selectedPage && (
          <DetailPanel page={selectedPage} onClose={() => setSelectedPage(null)} nowMs={nowMs} />
        )}
      </div>
    </div>
  )
}
