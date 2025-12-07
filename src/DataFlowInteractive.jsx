import React, { useCallback, useState } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Position,
} from 'reactflow'
import 'reactflow/dist/style.css'

const nodeTooltips = {
  'start': {
    title: '🎬 Traffic Generator',
    source: 'UI Dashboard',
    details: 'Initiates HTTP requests to test the migration. Can generate realistic traffic patterns or specific test scenarios.'
  },
  'check-lock': {
    title: '🔒 Traffic Lock Check',
    decision: 'Safety Mechanism',
    logic: [
      'If Traffic Lock = YES:',
      '  → Route 100% to Legacy (safe mode)',
      '  → Used during incidents or maintenance',
      '',
      'If Traffic Lock = NO:',
      '  → Proceed to weight check',
      '  → Normal migration mode'
    ],
    details: 'Safety switch to instantly route all traffic to Legacy service in case of emergency.'
  },
  'locked': {
    title: '🛑 Locked Mode',
    mode: 'Safe Mode',
    routing: '100% Legacy Service',
    details: 'All traffic goes to Legacy. Modern service receives no real requests. Used for emergency rollback or maintenance.'
  },
  'check-weight': {
    title: '⚖️ Weight Check',
    source: 'Redis',
    process: [
      '1. Read current_weight from Redis (0-100)',
      '2. Determine routing percentage',
      '3. Generate random number for canary selection'
    ],
    details: 'Reads the migration weight from Redis to determine what percentage of traffic should go to Modern service.'
  },
  'route': {
    title: '🔀 Route Traffic',
    algorithm: [
      'For each request:',
      '1. Generate random(0, 1)',
      '2. If random < weight/100:',
      '     → Primary: Modern',
      '     → Shadow: Legacy',
      '3. Else:',
      '     → Primary: Legacy',
      '     → Shadow: Modern',
      '',
      'Both services always execute!'
    ],
    details: 'Routes traffic based on weight. In shadow mode, both services always process the request, but only primary response is returned to client.'
  },
  'legacy': {
    title: '📦 Legacy PHP Service',
    tech: 'PHP/MySQL',
    port: '8080',
    process: [
      '• Receives request',
      '• Executes with original logic',
      '• Writes to DB (is_shadow=false or true)',
      '• Publishes db-state-updates to Kafka',
      '• Returns response'
    ],
    latency: 'Average: ~50ms',
    details: 'Original PHP monolith. Contains known bugs but proven stable. Gradually phases out from 100% to 0%.'
  },
  'modern': {
    title: '✨ Modern Go Service',
    tech: 'Go/PostgreSQL',
    port: '8081',
    process: [
      '• Receives request',
      '• Executes with fixed logic',
      '• Writes to DB (is_shadow=true or false)',
      '• Publishes db-state-updates to Kafka',
      '• Returns response'
    ],
    latency: 'Average: ~30ms (40% faster!)',
    details: 'New microservice with bug fixes and performance improvements. Gradually increases from 0% to 100%.'
  },
  'collect': {
    title: '📥 Collect Responses',
    collects: [
      '✅ Response A from Legacy (status, body, latency)',
      '✅ Response B from Modern (status, body, latency)',
      '⏱️ Timing measurements',
      '🔍 Comparison metadata'
    ],
    details: 'Gateway collects both responses for comparison. Only primary response is sent to client (zero latency impact).'
  },
  'kafka': {
    title: '📨 Kafka Topic: shadow-requests',
    broker: 'Port 9092',
    messageFormat: {
      tx_id: 'uuid-xxx',
      legacy_status: 200,
      modern_status: 200,
      legacy_latency: 52,
      modern_latency: 31,
      mode: 'shadowing',
      weight: 10,
      primary_target: 'legacy'
    },
    details: 'Publishes comparison data asynchronously. No impact on client response time.'
  },
  'consumes': {
    title: '📥 Kafka Consumer',
    service: 'Arbiter',
    topics: ['shadow-requests', 'db-state-updates'],
    process: [
      '• Subscribes to Kafka topics',
      '• Processes messages in batches',
      '• Extracts comparison data'
    ],
    details: 'Arbiter continuously consumes messages from Kafka for analysis.'
  },
  'compares': {
    title: '🔍 Compare Results',
    comparison: [
      'Compares:',
      '✓ Status codes: legacy_status == modern_status?',
      '✓ Response bodies: JSON diff',
      '✓ Database states: Query PostgreSQL',
      '✓ Business logic outcomes',
      '',
      'Result: MATCH or MISMATCH'
    ],
    details: 'Deep comparison of Legacy vs Modern to ensure Modern service produces identical results.'
  },
  'updates': {
    title: '📊 Update Metrics',
    redis: 'Stores in Redis',
    metrics: [
      'total_transactions++',
      'matched_transactions++ (if match)',
      'consistency_score = (matched/total) × 100',
      'last_check_timestamp',
      'mismatch_details[] (if any)'
    ],
    details: 'Updates real-time metrics in Redis for dashboard and decision engine.'
  },
  'check-score': {
    title: '🎯 Check Consistency Score',
    threshold: 'Score ≥ 99%',
    logic: [
      'If score ≥ 99%:',
      '  → Modern is highly reliable',
      '  → Proceed to completion check',
      '',
      'If score < 99%:',
      '  → Check if rollback needed'
    ],
    details: 'Evaluates if Modern service is consistent enough to increase traffic weight.'
  },
  'check-rollback': {
    title: '⚠️ Rollback Check',
    threshold: 'Score < 95%',
    logic: [
      'If score < 95%:',
      '  → CRITICAL: Modern not reliable',
      '  → Immediate rollback to 0%',
      '',
      'If 95% ≤ score < 99%:',
      '  → Monitor mode',
      '  → No action taken'
    ],
    details: 'Safety check to prevent unreliable service from receiving traffic.'
  },
  'check-complete': {
    title: '🏁 Completion Check',
    condition: 'Weight = 100%',
    logic: [
      'If weight = 100%:',
      '  → Migration is complete!',
      '  → Modern serves 100% traffic',
      '  → Legacy can be decommissioned',
      '',
      'If weight < 100%:',
      '  → Continue gradual increase'
    ],
    details: 'Checks if migration has reached 100% completion.'
  },
  'increase': {
    title: '✅ Increase Weight',
    action: 'Promote Modern Service',
    process: [
      '1. new_weight = current_weight + 10%',
      '2. POST /admin/set-weight to Gateway',
      '3. Gateway updates routing logic',
      '4. Save new weight to Redis',
      '5. Log promotion event'
    ],
    details: 'Gradually increases Modern service traffic by 10%. Promotes every cycle when score ≥ 99%.'
  },
  'rollback': {
    title: '⚠️ ROLLBACK',
    action: 'Emergency Rollback',
    severity: 'CRITICAL',
    process: [
      '1. Set weight = 0% (immediate)',
      '2. POST /admin/set-weight to Gateway',
      '3. All traffic returns to Legacy',
      '4. Alert operations team',
      '5. Log rollback event with details'
    ],
    details: 'Instant rollback to Legacy service. Triggered when Modern shows inconsistency < 95%.'
  },
  'complete': {
    title: '🎉 Migration Complete!',
    status: 'SUCCESS',
    achievements: [
      '✅ 100% traffic on Modern service',
      '✅ Consistency score ≥ 99%',
      '✅ All tests passed',
      '✅ Legacy can be safely decommissioned',
      '✅ Migration metrics recorded'
    ],
    details: 'Migration successfully completed. Modern service has proven reliable at 100% traffic.'
  },
  'monitor': {
    title: '👀 Monitor Mode',
    action: 'No Action',
    status: '95% ≤ score < 99%',
    behavior: [
      '• Continue observing',
      '• Wait for more data',
      '• Do not change weight',
      '• Check again in 10 seconds'
    ],
    details: 'Cautious monitoring when Modern is mostly reliable but not quite at promotion threshold.'
  }
}

const nodeDefaults = {
  style: {
    padding: '14px',
    borderRadius: '10px',
    border: '2px solid rgba(255, 255, 255, 0.2)',
    fontSize: '13px',
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    minWidth: '160px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
  },
}

const initialNodes = [
  // START
  { id: 'start', data: { label: 'Start\nTraffic Generator' }, position: { x: 50, y: 200 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' } },

  // GATEWAY CHECKS
  { id: 'check-lock', data: { label: 'Check Lock?' }, position: { x: 300, y: 200 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #16a34a, #22c55e)', shape: 'diamond' } },
  { id: 'locked', data: { label: 'Locked Mode\n100% Legacy' }, position: { x: 300, y: 50 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #dc2626, #ef4444)' } },
  { id: 'check-weight', data: { label: '⚖️ Check Weight' }, position: { x: 550, y: 200 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #16a34a, #22c55e)' } },
  { id: 'route', data: { label: 'Route Traffic' }, position: { x: 800, y: 200 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #16a34a, #22c55e)' } },

  // SERVICES
  { id: 'legacy', data: { label: 'Legacy PHP\nPort 8080' }, position: { x: 1050, y: 100 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #dc2626, #ef4444)' } },
  { id: 'modern', data: { label: 'Modern Go\nPort 8081' }, position: { x: 1050, y: 300 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #0891b2, #06b6d4)' } },

  // COLLECTION
  { id: 'collect', data: { label: 'Collect\nResponses' }, position: { x: 1300, y: 200 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)' } },

  // KAFKA
  { id: 'kafka', data: { label: 'Kafka\nshadow-requests' }, position: { x: 1550, y: 200 }, sourcePosition: Position.Bottom, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #2563eb, #3b82f6)' } },

  // ARBITER
  { id: 'consumes', data: { label: 'Consumes\nKafka Events' }, position: { x: 1550, y: 400 }, sourcePosition: Position.Bottom, targetPosition: Position.Top, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #ca8a04, #eab308)' } },
  { id: 'compares', data: { label: 'Compare\nLegacy vs Modern' }, position: { x: 1550, y: 550 }, sourcePosition: Position.Bottom, targetPosition: Position.Top, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #ca8a04, #eab308)' } },
  { id: 'updates', data: { label: 'Update\nMetrics' }, position: { x: 1550, y: 700 }, sourcePosition: Position.Bottom, targetPosition: Position.Top, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #ca8a04, #eab308)' } },

  // DECISION ENGINE
  { id: 'check-score', data: { label: 'Score ≥ 99%?' }, position: { x: 1300, y: 850 }, sourcePosition: Position.Left, targetPosition: Position.Top, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #ec4899, #f472b6)' } },
  { id: 'check-rollback', data: { label: '⚠️ Score < 95%?' }, position: { x: 1050, y: 850 }, sourcePosition: Position.Bottom, targetPosition: Position.Right, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #ec4899, #f472b6)' } },
  { id: 'check-complete', data: { label: 'Weight = 100%?' }, position: { x: 1550, y: 850 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #ec4899, #f472b6)' } },

  // ACTIONS
  { id: 'increase', data: { label: 'Increase\nweight += 10%' }, position: { x: 1550, y: 1000 }, sourcePosition: Position.Left, targetPosition: Position.Top, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #10b981, #22c55e)' } },
  { id: 'rollback', data: { label: '⚠️ ROLLBACK\nweight = 0%' }, position: { x: 1050, y: 1000 }, sourcePosition: Position.Left, targetPosition: Position.Top, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #dc2626, #ef4444)' } },
  { id: 'monitor', data: { label: 'Monitor\nNo Action' }, position: { x: 800, y: 850 }, sourcePosition: Position.Bottom, targetPosition: Position.Right, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #f59e0b, #fbbf24)' } },
  { id: 'complete', data: { label: 'Complete!\nMigration Success' }, position: { x: 1800, y: 850 }, sourcePosition: Position.Bottom, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #10b981, #22c55e)', minWidth: '180px' } },
]

const initialEdges = [
  { id: 'e1', source: 'start', target: 'check-lock', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 3 } },
  { id: 'e2', source: 'check-lock', target: 'locked', animated: true, style: { stroke: '#ef4444', strokeWidth: 2 }, label: 'YES', labelStyle: { fill: '#ef4444', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e3', source: 'check-lock', target: 'check-weight', animated: true, style: { stroke: '#22c55e', strokeWidth: 3 }, label: 'NO', labelStyle: { fill: '#22c55e', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e4', source: 'check-weight', target: 'route', animated: true, style: { stroke: '#22c55e', strokeWidth: 3 } },
  { id: 'e5', source: 'route', target: 'legacy', animated: true, style: { stroke: '#ef4444', strokeWidth: 2 }, label: 'Primary', labelStyle: { fill: '#ef4444', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e6', source: 'route', target: 'modern', animated: true, style: { stroke: '#06b6d4', strokeWidth: 2 }, label: 'Shadow', labelStyle: { fill: '#06b6d4', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e7', source: 'legacy', target: 'collect', animated: true, style: { stroke: '#ef4444', strokeWidth: 2 }, label: 'Response A', labelStyle: { fill: '#ef4444', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e8', source: 'modern', target: 'collect', animated: true, style: { stroke: '#06b6d4', strokeWidth: 2 }, label: 'Response B', labelStyle: { fill: '#06b6d4', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e9', source: 'collect', target: 'kafka', animated: true, style: { stroke: '#3b82f6', strokeWidth: 3 } },
  { id: 'e10', source: 'kafka', target: 'consumes', animated: true, style: { stroke: '#eab308', strokeWidth: 3 } },
  { id: 'e11', source: 'consumes', target: 'compares', animated: true, style: { stroke: '#eab308', strokeWidth: 2 } },
  { id: 'e12', source: 'compares', target: 'updates', animated: true, style: { stroke: '#eab308', strokeWidth: 2 } },
  { id: 'e13', source: 'updates', target: 'check-score', animated: true, style: { stroke: '#f472b6', strokeWidth: 3 } },
  { id: 'e14', source: 'check-score', target: 'check-complete', animated: true, style: { stroke: '#22c55e', strokeWidth: 2 }, label: 'YES', labelStyle: { fill: '#22c55e', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e15', source: 'check-score', target: 'check-rollback', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 }, label: 'NO', labelStyle: { fill: '#f59e0b', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e16', source: 'check-complete', target: 'complete', animated: true, style: { stroke: '#22c55e', strokeWidth: 3 }, label: 'YES', labelStyle: { fill: '#22c55e', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e17', source: 'check-complete', target: 'increase', animated: true, style: { stroke: '#22c55e', strokeWidth: 2 }, label: 'NO', labelStyle: { fill: '#22c55e', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e18', source: 'check-rollback', target: 'rollback', animated: true, style: { stroke: '#ef4444', strokeWidth: 3 }, label: 'YES', labelStyle: { fill: '#ef4444', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e19', source: 'check-rollback', target: 'monitor', animated: true, style: { stroke: '#fbbf24', strokeWidth: 2 }, label: 'NO', labelStyle: { fill: '#fbbf24', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e20', source: 'increase', target: 'check-lock', animated: true, style: { stroke: '#22c55e', strokeWidth: 2, strokeDasharray: '5,5' }, label: 'Update', labelStyle: { fill: '#22c55e', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e21', source: 'rollback', target: 'check-lock', animated: true, style: { stroke: '#ef4444', strokeWidth: 2, strokeDasharray: '5,5' }, label: 'Update', labelStyle: { fill: '#ef4444', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e22', source: 'monitor', target: 'check-score', animated: true, style: { stroke: '#fbbf24', strokeWidth: 2, strokeDasharray: '5,5' }, label: 'Loop', labelStyle: { fill: '#fbbf24', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
]

export default function DataFlowInteractive() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [tooltip, setTooltip] = useState({ visible: false, content: null, x: 0, y: 0 })

  const findPredecessors = useCallback((nodeId, visited = new Set()) => {
    if (visited.has(nodeId)) return visited
    visited.add(nodeId)
    const incomingEdges = initialEdges.filter(edge => edge.target === nodeId)
    incomingEdges.forEach(edge => findPredecessors(edge.source, visited))
    return visited
  }, [])

  const findSuccessors = useCallback((nodeId, visited = new Set()) => {
    if (visited.has(nodeId)) return visited
    visited.add(nodeId)
    const outgoingEdges = initialEdges.filter(edge => edge.source === nodeId)
    outgoingEdges.forEach(edge => findSuccessors(edge.target, visited))
    return visited
  }, [])

  const onNodeClick = useCallback((event, node) => {
    const tooltipData = nodeTooltips[node.id]
    if (tooltipData) {
      const tooltipWidth = 600
      const padding = 15
      let x = event.clientX + padding
      let y = event.clientY + padding
      if (x + tooltipWidth > window.innerWidth) x = event.clientX - tooltipWidth - padding
      if (y + 600 > window.innerHeight) y = window.innerHeight - 600 - padding
      setTooltip({ visible: true, content: tooltipData, x: Math.max(padding, x), y: Math.max(padding, y) })
    }
  }, [])

  const onNodeMouseEnter = useCallback((event, node) => {
    const predecessors = findPredecessors(node.id)
    const successors = findSuccessors(node.id)
    const allHighlighted = new Set([...predecessors, ...successors])
    const edgesToHighlight = new Set()
    initialEdges.forEach(edge => {
      if (allHighlighted.has(edge.source) && allHighlighted.has(edge.target)) edgesToHighlight.add(edge.id)
    })
    setNodes(nds => nds.map(n => ({ ...n, style: { ...n.style, opacity: allHighlighted.has(n.id) ? 1 : 0.3, filter: allHighlighted.has(n.id) ? 'brightness(1.2)' : 'brightness(0.7)' } })))
    setEdges(eds => eds.map(e => ({ ...e, style: { ...e.style, opacity: edgesToHighlight.has(e.id) ? 1 : 0.2, strokeWidth: edgesToHighlight.has(e.id) ? 4 : 2 }, animated: edgesToHighlight.has(e.id) })))
  }, [findPredecessors, findSuccessors, setNodes, setEdges])

  const onNodeMouseLeave = useCallback(() => {
    setNodes(nds => nds.map(n => ({ ...n, style: { ...n.style, opacity: 1, filter: 'none' } })))
    setEdges(eds => eds.map(e => ({ ...e, style: { ...e.style, opacity: 1, strokeWidth: [2, 3][e.style.strokeWidth === 3 ? 1 : 0] || 2 }, animated: true })))
  }, [setNodes, setEdges])

  const onPaneClick = useCallback(() => setTooltip({ visible: false, content: null, x: 0, y: 0 }), [])

  return (
    <div style={{ width: '100%', height: '900px', position: 'relative' }}>
      <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onNodeClick={onNodeClick} onNodeMouseEnter={onNodeMouseEnter} onNodeMouseLeave={onNodeMouseLeave} onPaneClick={onPaneClick} fitView attributionPosition="bottom-left">
        <Background color="#64748b" gap={16} />
        <Controls />
        <MiniMap nodeColor={(n) => {
          const c = { start: '#6366f1', 'check-lock': '#16a34a', locked: '#dc2626', 'check-weight': '#16a34a', route: '#16a34a', legacy: '#dc2626', modern: '#0891b2', collect: '#7c3aed', kafka: '#2563eb', consumes: '#ca8a04', compares: '#ca8a04', updates: '#ca8a04', 'check-score': '#ec4899', 'check-rollback': '#ec4899', 'check-complete': '#ec4899', increase: '#10b981', rollback: '#dc2626', monitor: '#f59e0b', complete: '#10b981' }
          return c[n.id] || '#475569'
        }} maskColor="rgba(0, 0, 0, 0.6)" />
      </ReactFlow>

      {tooltip.visible && tooltip.content && (
        <div style={{ position: 'fixed', left: tooltip.x, top: tooltip.y, backgroundColor: 'rgba(0, 0, 0, 0.96)', color: '#fff', padding: '20px', borderRadius: '12px', fontSize: '13px', maxWidth: '580px', maxHeight: '85vh', overflow: 'auto', zIndex: 1000, pointerEvents: 'none', border: '2px solid rgba(96, 165, 250, 0.5)', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.9)', lineHeight: '1.6' }}>
          <div style={{ fontWeight: 'bold', fontSize: '17px', marginBottom: '12px', color: '#60a5fa' }}>{tooltip.content.title}</div>
          {tooltip.content.decision && <div style={{ marginBottom: '10px' }}><span style={{ backgroundColor: 'rgba(167, 139, 250, 0.2)', padding: '5px 12px', borderRadius: '6px', fontSize: '12px', color: '#c4b5fd' }}>{tooltip.content.decision}</span></div>}
          {tooltip.content.logic && <div style={{ marginBottom: '12px' }}><span style={{ color: '#a78bfa', fontWeight: '600', fontSize: '14px' }}>🧠 Logic:</span><pre style={{ color: '#d1d5db', marginTop: '6px', paddingLeft: '10px', fontFamily: 'monospace', fontSize: '12px', whiteSpace: 'pre-wrap' }}>{tooltip.content.logic.join('\n')}</pre></div>}
          {tooltip.content.process && <div style={{ marginBottom: '12px' }}><span style={{ color: '#10b981', fontWeight: '600', fontSize: '14px' }}>⚙️ Process:</span><div style={{ color: '#d1d5db', marginTop: '6px', paddingLeft: '10px', fontSize: '13px' }}>{tooltip.content.process.map((item, idx) => <div key={idx} style={{ marginBottom: '4px' }}>{item}</div>)}</div></div>}
          {tooltip.content.algorithm && <div style={{ marginBottom: '12px' }}><span style={{ color: '#eab308', fontWeight: '600', fontSize: '14px' }}>🧮 Algorithm:</span><pre style={{ color: '#d1d5db', marginTop: '6px', fontFamily: 'monospace', fontSize: '12px', backgroundColor: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '6px', whiteSpace: 'pre-wrap' }}>{tooltip.content.algorithm.join('\n')}</pre></div>}
          {tooltip.content.messageFormat && <div style={{ marginBottom: '12px' }}><span style={{ color: '#3b82f6', fontWeight: '600', fontSize: '14px' }}>📨 Message:</span><pre style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)', padding: '10px', borderRadius: '6px', marginTop: '6px', fontSize: '11px', overflow: 'auto', color: '#d1d5db' }}>{JSON.stringify(tooltip.content.messageFormat, null, 2)}</pre></div>}
          {tooltip.content.achievements && <div style={{ marginBottom: '12px' }}><span style={{ color: '#22c55e', fontWeight: '600', fontSize: '14px' }}>🏆 Achievements:</span><div style={{ color: '#86efac', marginTop: '6px', paddingLeft: '10px', fontSize: '13px' }}>{tooltip.content.achievements.map((item, idx) => <div key={idx} style={{ marginBottom: '4px' }}>{item}</div>)}</div></div>}
          {tooltip.content.behavior && <div style={{ marginBottom: '12px' }}><span style={{ color: '#fbbf24', fontWeight: '600', fontSize: '14px' }}>📋 Behavior:</span><div style={{ color: '#d1d5db', marginTop: '6px', paddingLeft: '10px', fontSize: '13px' }}>{tooltip.content.behavior.map((item, idx) => <div key={idx} style={{ marginBottom: '4px' }}>{item}</div>)}</div></div>}
          {tooltip.content.details && <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', fontSize: '12px', color: '#9ca3af', fontStyle: 'italic' }}>{tooltip.content.details}</div>}
        </div>
      )}
    </div>
  )
}
