'use client'

import { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import PageEditor from '@/components/PageEditor'

export default function Home() {
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null)

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        onPageSelect={setSelectedPageId}
        selectedPageId={selectedPageId}
        onCreatePage={() => {}}
      />
      {selectedPageId ? (
        <PageEditor pageId={selectedPageId} />
      ) : (
        <div className="flex-1 flex items-center justify-center bg-white">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Welcome to Notion Clone</h2>
            <p className="text-gray-500">Select a page from the sidebar or create a new one to get started</p>
          </div>
        </div>
      )}
    </div>
  )
}
