import React, { useEffect, useRef } from 'react'
import mermaid from 'mermaid'

let idCounter = 0

export default function MermaidDiagram({ code, theme = 'default' }) {
  const containerRef = useRef(null)

  useEffect(() => {
    mermaid.initialize({ startOnLoad: false, theme })
    const id = `mermaid-${++idCounter}`
    // mermaid.render returns a promise in modern mermaid
    mermaid
      .render(id, code)
      .then(({ svg }) => {
        if (containerRef.current) containerRef.current.innerHTML = svg
      })
      .catch((err) => {
        if (containerRef.current) containerRef.current.innerHTML = `<pre class="mermaid-error">${err?.message ?? err}</pre>`
      })
  }, [code, theme])

  return <div ref={containerRef} className="mermaid-wrapper" />
}
