'use client'

import { useState, useEffect } from 'react'
import { Plus, FileText, ChevronRight, ChevronDown, Trash2 } from 'lucide-react'
import { Page } from '@/lib/supabase'

interface SidebarProps {
  onPageSelect: (pageId: string) => void
  selectedPageId: string | null
  onCreatePage: () => void
}

export default function Sidebar({ onPageSelect, selectedPageId, onCreatePage }: SidebarProps) {
  const [pages, setPages] = useState<Page[]>([])
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchPages()
  }, [])

  const fetchPages = async () => {
    try {
      const response = await fetch('/api/pages')
      const data = await response.json()
      setPages(data)
    } catch (error) {
      console.error('Failed to fetch pages:', error)
    }
  }

  const handleCreatePage = async () => {
    try {
      const response = await fetch('/api/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Untitled', icon: '📄' }),
      })
      const newPage = await response.json()
      setPages([newPage, ...pages])
      onPageSelect(newPage.id)
    } catch (error) {
      console.error('Failed to create page:', error)
    }
  }

  const handleDeletePage = async (pageId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await fetch(`/api/pages/${pageId}`, { method: 'DELETE' })
      setPages(pages.filter(p => p.id !== pageId))
      if (selectedPageId === pageId) {
        onPageSelect('')
      }
    } catch (error) {
      console.error('Failed to delete page:', error)
    }
  }

  const toggleExpanded = (pageId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const newExpanded = new Set(expandedPages)
    if (newExpanded.has(pageId)) {
      newExpanded.delete(pageId)
    } else {
      newExpanded.add(pageId)
    }
    setExpandedPages(newExpanded)
  }

  const getChildPages = (parentId: string | null) => {
    return pages.filter(p => p.parent_id === parentId)
  }

  const renderPage = (page: Page, level: number = 0) => {
    const childPages = getChildPages(page.id)
    const hasChildren = childPages.length > 0
    const isExpanded = expandedPages.has(page.id)
    const isSelected = selectedPageId === page.id

    return (
      <div key={page.id}>
        <div
          className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer hover:bg-gray-100 group ${
            isSelected ? 'bg-gray-100' : ''
          }`}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={() => onPageSelect(page.id)}
        >
          {hasChildren && (
            <button
              onClick={(e) => toggleExpanded(page.id, e)}
              className="p-0.5 hover:bg-gray-200 rounded"
            >
              {isExpanded ? (
                <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronRight className="w-3 h-3" />
              )}
            </button>
          )}
          {!hasChildren && <div className="w-4" />}
          <span className="text-sm">{page.icon || '📄'}</span>
          <span className="flex-1 text-sm truncate">{page.title}</span>
          <button
            onClick={(e) => handleDeletePage(page.id, e)}
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded"
          >
            <Trash2 className="w-3 h-3 text-gray-500" />
          </button>
        </div>
        {hasChildren && isExpanded && (
          <div>
            {childPages.map(child => renderPage(child, level + 1))}
          </div>
        )}
      </div>
    )
  }

  const rootPages = getChildPages(null)

  return (
    <div className="w-64 h-screen bg-gray-50 border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-lg font-semibold">Notion Clone</h1>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2">
        <button
          onClick={handleCreatePage}
          className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md mb-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Page</span>
        </button>

        <div className="space-y-0.5">
          {rootPages.map(page => renderPage(page))}
        </div>
      </div>
    </div>
  )
}
