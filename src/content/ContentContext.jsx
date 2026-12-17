import { createContext, useContext, useEffect, useState } from 'react'
import { isSupabaseConfigured } from '../lib/config'
import { fallbackContent, loadPublicContent } from '../lib/publicContent'

const ContentContext = createContext(fallbackContent)

// Loads the live site content from Supabase on every page load, so changes
// made in /admin show up without rebuilding or redeploying the site.
export function ContentProvider({ children }) {
  const [content, setContent] = useState(isSupabaseConfigured ? null : fallbackContent)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let cancelled = false
    loadPublicContent()
      .then((c) => !cancelled && setContent(c))
      .catch((err) => {
        console.error(err)
        if (!cancelled) setContent(fallbackContent)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!content?.site) return
    if (content.site.title) document.title = content.site.title
    if (content.site.metaDescription) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', content.site.metaDescription)
    }
  }, [content])

  if (!content) {
    return (
      <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-blue" />
      </div>
    )
  }

  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>
}

export const useContent = () => useContext(ContentContext)
