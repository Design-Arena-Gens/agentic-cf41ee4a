'use client'

import { useState, useEffect } from 'react'
import { Page } from '@/lib/supabase'
import Editor from './Editor'
import { Smile } from 'lucide-react'

interface PageEditorProps {
  pageId: string
}

export default function PageEditor({ pageId }: PageEditorProps) {
  const [page, setPage] = useState<Page | null>(null)
  const [content, setContent] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (pageId) {
      fetchPage()
      fetchBlocks()
    }
  }, [pageId])

  const fetchPage = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/pages/${pageId}`)
      const data = await response.json()
      setPage(data)
    } catch (error) {
      console.error('Failed to fetch page:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchBlocks = async () => {
    try {
      const response = await fetch(`/api/blocks?pageId=${pageId}`)
      const blocks = await response.json()
      if (blocks.length > 0) {
        setContent(blocks[0].content.html || '')
      } else {
        setContent('')
      }
    } catch (error) {
      console.error('Failed to fetch blocks:', error)
    }
  }

  const handleTitleChange = async (newTitle: string) => {
    if (!page) return
    
    try {
      const response = await fetch(`/api/pages/${pageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle }),
      })
      const updatedPage = await response.json()
      setPage(updatedPage)
    } catch (error) {
      console.error('Failed to update title:', error)
    }
  }

  const handleIconChange = async (newIcon: string) => {
    if (!page) return
    
    try {
      const response = await fetch(`/api/pages/${pageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ icon: newIcon }),
      })
      const updatedPage = await response.json()
      setPage(updatedPage)
    } catch (error) {
      console.error('Failed to update icon:', error)
    }
  }

  const handleContentChange = async (newContent: string) => {
    setContent(newContent)
    
    try {
      const response = await fetch(`/api/blocks?pageId=${pageId}`)
      const blocks = await response.json()
      
      if (blocks.length > 0) {
        await fetch(`/api/blocks/${blocks[0].id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: { html: newContent },
            type: 'text',
            position: 0,
          }),
        })
      } else {
        await fetch('/api/blocks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            page_id: pageId,
            type: 'text',
            content: { html: newContent },
            position: 0,
          }),
        })
      }
    } catch (error) {
      console.error('Failed to save content:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    )
  }

  if (!page) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-400">Page not found</div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-8 py-16">
        <div className="mb-4">
          <button
            onClick={() => {
              const newIcon = prompt('Enter an emoji:', page.icon || '📄')
              if (newIcon) handleIconChange(newIcon)
            }}
            className="text-6xl hover:bg-gray-100 rounded-lg p-2 transition-colors"
          >
            {page.icon || '📄'}
          </button>
        </div>

        <input
          type="text"
          value={page.title}
          onChange={(e) => handleTitleChange(e.target.value)}
          className="text-4xl font-bold w-full border-none outline-none mb-4 placeholder-gray-300"
          placeholder="Untitled"
        />

        <Editor
          content={content}
          onChange={handleContentChange}
          placeholder="Start writing..."
        />
      </div>
    </div>
  )
}
