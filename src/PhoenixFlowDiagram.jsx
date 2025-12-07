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

// Tooltips data for each node
const nodeTooltips = {
  'user': {
    title: '👤 User Upload',
    input: ['PHP monolith files', 'File structure', 'Codebase'],
    output: ['uploadId', 'Files stored in system'],
    details: 'User uploads their PHP monolith application for migration to microservices'
  },
  'aggregator': {
    title: '🎯 Aggregator Agent',
    model: 'GPT-4o',
    role: 'Orchestrator',
    input: ['uploadId', 'endpointId', 'target language (Go/Python/Node-TS)'],
    computation: ['• Coordinates all 5 specialist agents', '• Manages sequential workflow', '• Handles error retry logic (3 attempts)', '• Validates outputs with Zod schemas', '• Assembles final package'],
    output: ['MigrationResult', 'downloadUrl', 'metadata', 'success status'],
    details: 'Master orchestrator running GPT-4o. Cost: ~$2.20 per migration. Coordinates entire 1-2 minute workflow.',
    cost: '$2.20',
    time: '1-2 minutes total'
  },
  'architecture': {
    title: '🏗️ Architecture Agent',
    model: 'Claude 3.5 Haiku',
    role: 'Fast Scanner',
    input: ['monolithCode: string', 'fileStructure: Files'],
    computation: ['• Scans file structure', '• Detects API endpoints', '• Extracts technologies used', '• Identifies database schemas', '• Maps dependencies'],
    output: ['projectName', 'description', 'endpoints[]', 'technologies[]', 'databaseDetected', 'recommendations[]'],
    details: 'Fast pattern recognition using Claude Haiku. Temperature 0.1 for deterministic results.',
    cost: '$0.05',
    time: '10-20 seconds'
  },
  'endpoint': {
    title: '🔍 Endpoint Analysis Agent',
    model: 'Claude Haiku 4.5',
    role: 'Deep Analyzer',
    input: ['endpoint: Endpoint', 'fileContent: string', 'relatedFiles: Files'],
    computation: ['• Deep code analysis', '• Extract input parameters', '• Map business logic flow', '• Identify database operations', '• Detect dependencies', '• Security considerations'],
    output: ['endpointPath', 'method (GET/POST/etc)', 'inputParameters[]', 'businessLogic', 'databaseOperations[]', 'dependencies[]', 'securityConsiderations[]'],
    details: 'Complex reasoning with Claude Haiku 4.5 for deep endpoint understanding.',
    cost: '$0.50',
    time: '15-30 seconds'
  },
  'generator': {
    title: '⚙️ Microservice Generator',
    model: 'Claude 3.5 Haiku',
    role: 'Code Creator',
    input: ['endpointAnalysis', 'language: go/python/node-ts', 'serviceName: string'],
    computation: ['• Generate service handlers', '• Create data models', '• Build API routes', '• Generate Dockerfile', '• Setup dependencies', '• Create env variables', '• Write build instructions'],
    output: ['serviceName', 'language', 'port', 'files[]', 'dockerfile', 'dependencies[]', 'environmentVariables[]', 'buildInstructions[]', 'apiDocumentation'],
    details: 'Creative code generation using Claude Haiku with strict temperature 0.1.',
    cost: '$2.00',
    time: '30-60 seconds'
  },
  'repair': {
    title: '🔧 Code Repair Agent',
    model: 'Claude 3.5 Sonnet',
    role: 'Error Fixer',
    input: ['microservice: Microservice', 'language: string'],
    computation: ['• Fix import statements', '• Resolve syntax errors', '• Correct structure issues', '• Validate compilation', '• Ensure best practices'],
    output: ['Repaired Microservice', 'Fixed imports', 'Corrected syntax', 'Validated structure'],
    details: 'Precise error fixing with Claude Sonnet. Ensures code compiles correctly.',
    cost: 'included',
    time: '10-15 seconds'
  },
  'verifier': {
    title: '✅ Verifier Agent',
    model: 'Claude 3.5 Haiku',
    role: 'Quality Checker',
    input: ['microservice: Microservice'],
    computation: ['• Quality assessment', '• Security audit', '• Code scoring (0-100)', '• Best practices check', '• Performance review'],
    output: ['passed: boolean', 'issues[]', 'optimizations[]', 'securityChecks[]', 'score: 0-100', 'finalRecommendations[]'],
    details: 'Consistent quality checks with Claude Haiku. Temperature 0.1 for reliable scoring.',
    cost: '$0.10',
    time: '10-15 seconds'
  },
  'package': {
    title: '📦 Package ZIP',
    output: ['Complete microservice package', 'All generated files', 'Dockerfile', 'Documentation', 'Build instructions'],
    details: 'Final packaged output ready for download'
  },
  'download': {
    title: '⬇️ User Download',
    data: 'microservice.zip',
    fields: ['• All service files', '• Dockerfile', '• Dependencies list', '• Environment variables', '• Build instructions', '• API documentation'],
    details: 'Complete microservice ready to deploy. Total cost: ~$4.85 per endpoint migration.'
  }
}

const nodeDefaults = {
  style: {
    padding: '16px',
    borderRadius: '12px',
    border: '2px solid rgba(255, 255, 255, 0.2)',
    fontSize: '14px',
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    minWidth: '200px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
  },
}

const initialNodes = [
  // USER INPUT
  {
    id: 'user',
    data: { label: 'User Upload\nPHP Monolith Files' },
    position: { x: 50, y: 200 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #1e3a8a, #2563eb)' }
  },

  // AGGREGATOR (Central Orchestrator)
  {
    id: 'aggregator',
    data: { label: 'Aggregator Agent\nGPT-4o\nOrchestrator' },
    position: { x: 400, y: 200 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    style: {
      ...nodeDefaults.style,
      background: 'linear-gradient(135deg, #dc2626, #ef4444)',
      boxShadow: '0 0 30px rgba(220, 38, 38, 0.5)',
      minWidth: '220px'
    }
  },

  // SPECIALIST AGENTS (Right side, stacked)
  {
    id: 'architecture',
    data: { label: 'Architecture Agent\nClaude 3.5 Haiku\nFast Scanner' },
    position: { x: 800, y: 0 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #0891b2, #06b6d4)' }
  },
  {
    id: 'endpoint',
    data: { label: 'Endpoint Analysis\nClaude Haiku 4.5\nDeep Analyzer' },
    position: { x: 800, y: 110 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #0284c7, #0ea5e9)' }
  },
  {
    id: 'generator',
    data: { label: 'Microservice Generator\nClaude 3.5 Haiku\nCode Creator' },
    position: { x: 800, y: 220 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #ca8a04, #eab308)' }
  },
  {
    id: 'repair',
    data: { label: 'Code Repair Agent\nClaude 3.5 Sonnet\nError Fixer' },
    position: { x: 800, y: 330 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #ea580c, #f97316)' }
  },
  {
    id: 'verifier',
    data: { label: 'Verifier Agent\nClaude 3.5 Haiku\nQuality Checker' },
    position: { x: 800, y: 440 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #16a34a, #22c55e)' }
  },

  // OUTPUT
  {
    id: 'package',
    data: { label: 'Package ZIP\nDownload Ready' },
    position: { x: 1200, y: 200 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)' }
  },
  {
    id: 'download',
    data: { label: 'User Downloads\nComplete Microservice' },
    position: { x: 1520, y: 200 },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #15803d, #16a34a)' }
  },
]

const initialEdges = [
  // User to Aggregator
  { id: 'e-user-agg', source: 'user', target: 'aggregator', animated: true, style: { stroke: '#60a5fa', strokeWidth: 3 }, label: 'Upload', labelStyle: { fill: '#60a5fa', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },

  // Aggregator to Agents (with bi-directional flow)
  { id: 'e-agg-arch', source: 'aggregator', target: 'architecture', animated: true, style: { stroke: '#06b6d4', strokeWidth: 2 }, label: 'Step 1', labelStyle: { fill: '#06b6d4', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e-arch-agg', source: 'architecture', target: 'aggregator', animated: true, style: { stroke: '#06b6d4', strokeWidth: 2, strokeDasharray: '5,5' }, label: 'Result', labelStyle: { fill: '#67e8f9', fontWeight: 500, fontSize: 13 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },

  { id: 'e-agg-end', source: 'aggregator', target: 'endpoint', animated: true, style: { stroke: '#0ea5e9', strokeWidth: 2 }, label: 'Step 2', labelStyle: { fill: '#0ea5e9', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e-end-agg', source: 'endpoint', target: 'aggregator', animated: true, style: { stroke: '#0ea5e9', strokeWidth: 2, strokeDasharray: '5,5' }, label: 'Details', labelStyle: { fill: '#38bdf8', fontWeight: 500, fontSize: 13 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },

  { id: 'e-agg-gen', source: 'aggregator', target: 'generator', animated: true, style: { stroke: '#eab308', strokeWidth: 2 }, label: 'Step 3', labelStyle: { fill: '#eab308', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e-gen-agg', source: 'generator', target: 'aggregator', animated: true, style: { stroke: '#eab308', strokeWidth: 2, strokeDasharray: '5,5' }, label: 'Code', labelStyle: { fill: '#fde047', fontWeight: 500, fontSize: 13 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },

  { id: 'e-agg-rep', source: 'aggregator', target: 'repair', animated: true, style: { stroke: '#f97316', strokeWidth: 2 }, label: 'Step 3.5', labelStyle: { fill: '#f97316', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e-rep-agg', source: 'repair', target: 'aggregator', animated: true, style: { stroke: '#f97316', strokeWidth: 2, strokeDasharray: '5,5' }, label: 'Fixed', labelStyle: { fill: '#fb923c', fontWeight: 500, fontSize: 13 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },

  { id: 'e-agg-ver', source: 'aggregator', target: 'verifier', animated: true, style: { stroke: '#22c55e', strokeWidth: 2 }, label: 'Step 4', labelStyle: { fill: '#22c55e', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
  { id: 'e-ver-agg', source: 'verifier', target: 'aggregator', animated: true, style: { stroke: '#22c55e', strokeWidth: 2, strokeDasharray: '5,5' }, label: 'Report', labelStyle: { fill: '#4ade80', fontWeight: 500, fontSize: 13 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },

  // Aggregator to Package
  { id: 'e-agg-pkg', source: 'aggregator', target: 'package', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 3 }, label: 'Step 5', labelStyle: { fill: '#8b5cf6', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },

  // Package to Download
  { id: 'e-pkg-dl', source: 'package', target: 'download', animated: true, style: { stroke: '#16a34a', strokeWidth: 3 }, label: 'Complete', labelStyle: { fill: '#22c55e', fontWeight: 600, fontSize: 14 }, labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 } },
]

export default function PhoenixFlowDiagram() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [tooltip, setTooltip] = useState({ visible: false, content: null, x: 0, y: 0 })
  const [highlightedNodes, setHighlightedNodes] = useState(new Set())
  const [highlightedEdges, setHighlightedEdges] = useState(new Set())

  const findPredecessors = useCallback((nodeId, visited = new Set()) => {
    if (visited.has(nodeId)) return visited
    visited.add(nodeId)

    const incomingEdges = initialEdges.filter(edge => edge.target === nodeId)
    incomingEdges.forEach(edge => {
      findPredecessors(edge.source, visited)
    })

    return visited
  }, [])

  const findSuccessors = useCallback((nodeId, visited = new Set()) => {
    if (visited.has(nodeId)) return visited
    visited.add(nodeId)

    const outgoingEdges = initialEdges.filter(edge => edge.source === nodeId)
    outgoingEdges.forEach(edge => {
      findSuccessors(edge.target, visited)
    })

    return visited
  }, [])

  const onNodeClick = useCallback((event, node) => {
    const tooltipData = nodeTooltips[node.id]
    if (tooltipData) {
      const tooltipWidth = 550
      const tooltipMaxHeight = window.innerHeight * 0.8
      const padding = 15

      let x = event.clientX + padding
      let y = event.clientY + padding

      if (x + tooltipWidth > window.innerWidth) {
        x = event.clientX - tooltipWidth - padding
      }

      if (y + tooltipMaxHeight > window.innerHeight) {
        y = window.innerHeight - tooltipMaxHeight - padding
      }

      setTooltip({
        visible: true,
        content: tooltipData,
        x: Math.max(padding, x),
        y: Math.max(padding, y)
      })
    }
  }, [])

  const onNodeMouseEnter = useCallback((event, node) => {
    const predecessors = findPredecessors(node.id)
    const successors = findSuccessors(node.id)
    const allHighlighted = new Set([...predecessors, ...successors])

    setHighlightedNodes(allHighlighted)

    const edgesToHighlight = new Set()
    initialEdges.forEach(edge => {
      if (allHighlighted.has(edge.source) && allHighlighted.has(edge.target)) {
        edgesToHighlight.add(edge.id)
      }
    })
    setHighlightedEdges(edgesToHighlight)

    setNodes(nds => nds.map(n => ({
      ...n,
      style: {
        ...n.style,
        opacity: allHighlighted.has(n.id) ? 1 : 0.3,
        filter: allHighlighted.has(n.id) ? 'brightness(1.2)' : 'brightness(0.7)'
      }
    })))

    setEdges(eds => eds.map(e => ({
      ...e,
      style: {
        ...e.style,
        opacity: edgesToHighlight.has(e.id) ? 1 : 0.2,
        strokeWidth: edgesToHighlight.has(e.id) ? 4 : 2
      },
      animated: edgesToHighlight.has(e.id)
    })))
  }, [findPredecessors, findSuccessors, setNodes, setEdges])

  const onNodeMouseLeave = useCallback(() => {
    setHighlightedNodes(new Set())
    setHighlightedEdges(new Set())

    setNodes(nds => nds.map(n => ({
      ...n,
      style: {
        ...n.style,
        opacity: 1,
        filter: 'none'
      }
    })))

    setEdges(eds => eds.map(e => ({
      ...e,
      style: {
        ...e.style,
        opacity: 1,
        strokeWidth: e.id.includes('-agg-') || e.id.includes('user') || e.id.includes('pkg') ? 3 : 2
      },
      animated: true
    })))
  }, [setNodes, setEdges])

  const onPaneClick = useCallback(() => {
    setTooltip({ visible: false, content: null, x: 0, y: 0 })
  }, [])

  return (
    <div style={{ width: '100%', height: '700px', position: 'relative' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onNodeMouseEnter={onNodeMouseEnter}
        onNodeMouseLeave={onNodeMouseLeave}
        onPaneClick={onPaneClick}
        fitView
        attributionPosition="bottom-left"
      >
        <Background color="#64748b" gap={16} />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            if (node.id === 'user') return '#2563eb'
            if (node.id === 'aggregator') return '#dc2626'
            if (node.id === 'architecture') return '#0891b2'
            if (node.id === 'endpoint') return '#0284c7'
            if (node.id === 'generator') return '#ca8a04'
            if (node.id === 'repair') return '#ea580c'
            if (node.id === 'verifier') return '#16a34a'
            if (node.id === 'package') return '#7c3aed'
            if (node.id === 'download') return '#15803d'
            return '#475569'
          }}
          maskColor="rgba(0, 0, 0, 0.6)"
        />
      </ReactFlow>

      {tooltip.visible && tooltip.content && (
        <div
          style={{
            position: 'fixed',
            left: tooltip.x,
            top: tooltip.y,
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            color: '#fff',
            padding: '18px',
            borderRadius: '10px',
            fontSize: '13px',
            maxWidth: '520px',
            maxHeight: '80vh',
            overflow: 'auto',
            zIndex: 1000,
            pointerEvents: 'none',
            border: '2px solid rgba(96, 165, 250, 0.5)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.8)',
            lineHeight: '1.6'
          }}
        >
          <div style={{ fontWeight: 'bold', fontSize: '16px', marginBottom: '10px', color: '#60a5fa' }}>
            {tooltip.content.title}
          </div>

          {tooltip.content.model && (
            <div style={{ marginBottom: '8px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <span style={{
                backgroundColor: 'rgba(96, 165, 250, 0.2)',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#93c5fd'
              }}>
                🤖 {tooltip.content.model}
              </span>
              {tooltip.content.role && (
                <span style={{
                  backgroundColor: 'rgba(167, 139, 250, 0.2)',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#c4b5fd'
                }}>
                  {tooltip.content.role}
                </span>
              )}
              {tooltip.content.cost && (
                <span style={{
                  backgroundColor: 'rgba(34, 197, 94, 0.2)',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#86efac'
                }}>
                  💰 {tooltip.content.cost}
                </span>
              )}
              {tooltip.content.time && (
                <span style={{
                  backgroundColor: 'rgba(251, 146, 60, 0.2)',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#fdba74'
                }}>
                  ⏱️ {tooltip.content.time}
                </span>
              )}
            </div>
          )}

          {tooltip.content.input && (
            <div style={{ marginBottom: '10px' }}>
              <span style={{ color: '#10b981', fontWeight: '600', fontSize: '13px' }}>📥 Input:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '10px' }}>
                {Array.isArray(tooltip.content.input) ? (
                  tooltip.content.input.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '3px' }}>• {item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.input}</span>
                )}
              </div>
            </div>
          )}

          {tooltip.content.computation && (
            <div style={{ marginBottom: '10px' }}>
              <span style={{ color: '#a78bfa', fontWeight: '600', fontSize: '13px' }}>⚙️ Processing:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '10px' }}>
                {Array.isArray(tooltip.content.computation) ? (
                  tooltip.content.computation.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '3px' }}>{item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.computation}</span>
                )}
              </div>
            </div>
          )}

          {tooltip.content.output && (
            <div style={{ marginBottom: '10px' }}>
              <span style={{ color: '#ec4899', fontWeight: '600', fontSize: '13px' }}>📤 Output:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '10px' }}>
                {Array.isArray(tooltip.content.output) ? (
                  tooltip.content.output.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '3px' }}>{item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.output}</span>
                )}
              </div>
            </div>
          )}

          {tooltip.content.fields && (
            <div style={{ marginBottom: '10px' }}>
              <span style={{ color: '#ec4899', fontWeight: '600', fontSize: '13px' }}>📋 Contents:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '10px' }}>
                {Array.isArray(tooltip.content.fields) ? (
                  tooltip.content.fields.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '3px' }}>{item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.fields}</span>
                )}
              </div>
            </div>
          )}

          {tooltip.content.details && (
            <div style={{
              marginTop: '10px',
              paddingTop: '10px',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              fontSize: '12px',
              color: '#9ca3af',
              fontStyle: 'italic'
            }}>
              {tooltip.content.details}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
