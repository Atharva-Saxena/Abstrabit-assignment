'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Bookmark = {
  id: string
  title: string
  url: string
  created_at: string
}

export default function BookmarkList() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchBookmarks()

    const channel = supabase
      .channel('bookmarks')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookmarks' }, () => {
        setTimeout(() => fetchBookmarks(), 500)
      })
      .subscribe()

    const handleBookmarkAdded = () => {
      fetchBookmarks()
    }
    
    window.addEventListener('bookmark-added', handleBookmarkAdded)

    return () => {
      supabase.removeChannel(channel)
      window.removeEventListener('bookmark-added', handleBookmarkAdded)
    }
  }, [])

  async function fetchBookmarks() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    setBookmarks(data || [])
    setLoading(false)
  }

  async function deleteBookmark(id: string) {
    await supabase.from('bookmarks').delete().eq('id', id)
  }

  if (loading) return <div className="text-center py-8">Loading...</div>

  return (
    <div className="space-y-3">
      {bookmarks.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No bookmarks yet. Add one above!</p>
      ) : (
        bookmarks.map((bookmark) => (
          <div key={bookmark.id} className="bg-white p-4 rounded-lg shadow flex justify-between items-start">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{bookmark.title}</h3>
              <a href={bookmark.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm break-all">
                {bookmark.url}
              </a>
            </div>
            <button onClick={() => deleteBookmark(bookmark.id)} className="ml-4 text-red-600 hover:text-red-800 font-medium">
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  )
}
