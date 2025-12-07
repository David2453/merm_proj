import React from 'react'

export function DiagramNode({ id, label, sublabels = [], color, className = '', onClick }) {
  return (
    <div 
      className={`diagram-node ${className}`} 
      style={{ '--node-color': color }}
      onClick={() => onClick?.(id)}
    >
      <div className="node-label">{label}</div>
      {sublabels.length > 0 && (
        <div className="node-sublabels">
          {sublabels.map((sub, i) => (
            <div key={i} className="node-sublabel">{sub}</div>
          ))}
        </div>
      )}
    </div>
  )
}

export function DiagramArrow({ from, to, className = '' }) {
  return <div className={`diagram-arrow ${className}`} data-from={from} data-to={to} />
}

export function DiagramLayer({ title, children, className = '' }) {
  return (
    <div className={`diagram-layer ${className}`}>
      <div className="layer-title">{title}</div>
      <div className="layer-content">{children}</div>
    </div>
  )
}
