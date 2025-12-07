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
  'ON_I1': {
    title: '📍 User Location',
    input: ['Latitude & Longitude', 'Full address', 'Neighborhood name'],
    output: ['Geocoded location sent to backend'],
    details: 'Coordinates are used to find the exact Census tract and gather demographic data'
  },
  'ON_I2': {
    title: '📍 User Preferences',
    input: ['Industry type (optional)', 'Budget range (optional)'],
    output: ['Filters for recommendations'],
    details: 'Can include specific business categories to analyze survival rates and match opportunities'
  },
  'ON_D1': {
    title: '🔍 Census Service',
    function: 'analyze_area(lat, lon)',
    output: ['• Geographic identifiers (state, county, tract)', '• Total population & median age', '• Median household income', '• Employment by sector', '• Poverty & rental rates', '• Area classification cluster'],
    details: 'Queries local database with Census tract data. Returns foundational demographics for the area.'
  },
  'ON_D2': {
    title: '🔍 Detailed Analysis',
    function: 'analyze_area_detailed(lat, lon)',
    output: ['• Block-level geographic data', '• Detailed income distribution', '• Education levels (bachelor+)', '• Housing tenure (owners vs renters)', '• Work-from-home percentage', '• High-income household rate'],
    details: 'Calls Census ACS5 API for granular demographic profile at the block level.'
  },
  'ON_D3': {
    title: '🔍 Business Survival',
    function: 'get_survival_rate_by_industry(...)',
    output: ['• 5-year survival rate (%)', '• Number of firms in 2017', '• Risk interpretation', '• Industry category'],
    details: 'Returns historical survival statistics: ≥80% Excellent, ≥70% Good, ≥60% Moderate, ≥50% Challenging, <50% High Risk'
  },
  'ON_A1': {
    title: '🤖 Demographics Agent',
    input: ['Location coordinates', 'Census demographics', 'Detailed income & education data'],
    computation: ['• Calculates household income brackets', '• Determines % high-income ($75k+)', '• Analyzes education attainment', '• Assesses poverty & affluence rates'],
    output: ['• 3-5 business recommendations', '• Confidence level per recommendation', '• Target customer segment', '• Price point strategy', '• Key demographic insights'],
    details: 'Uses AI (Claude Haiku) to match businesses to population characteristics, income levels, and education profiles.'
  },
  'ON_A2': {
    title: '🤖 Industry Agent',
    input: ['Location data', 'Census workforce statistics', 'Detailed employment sectors'],
    computation: ['• Analyzes workforce composition', '• Finance sector: if >15% → upscale services', '• Arts/culture: if >10% → creative businesses', '• Professional services: if >15% → quick-service needs'],
    output: ['• 3-5 business recommendations', '• Industry synergy score', '• Competition assessment', '• Market gap analysis', '• Supporting workforce data'],
    details: 'Uses AI to identify opportunities based on local workforce. Matches business types to employment patterns.'
  },
  'ON_A3': {
    title: '🤖 Lifestyle Agent',
    input: ['Detailed demographics', 'Housing & commute patterns'],
    computation: ['• Renter rate >60% → high mobility area', '• Work-from-home >30% → daytime foot traffic', '• Analyzes housing stability', '• Evaluates commute behaviors'],
    output: ['• 3-5 business recommendations', '• Lifestyle fit score', '• Foot traffic patterns', '• Customer behavior insights'],
    details: 'Uses AI to match businesses to lifestyle patterns, housing stability, and daily routines of residents.'
  },
  'ON_A4': {
    title: '🎯 Aggregator Agent',
    input: ['All location data', 'Outputs from 3 specialist agents'],
    computation: ['• Ranks by multi-agent consensus', '• Validates with Census data citations', '• Assesses market gaps', '• Calculates risk-adjusted scores', '• Must produce exactly 3 + 1 wild card'],
    output: ['• Top 3 ranked recommendations', '• Confidence score (0-100)', '• Why this location (with evidence)', '• Target customer profile', '• Investment range estimate', '• Risk level assessment', '• Wild card recommendation', '• Location strengths & challenges'],
    details: 'Uses advanced AI (GPT-4o) to synthesize all agent insights into final ranked recommendations with detailed justification.'
  },
  'ON_O1': {
    title: '📤 Top 3 Business Recommendations',
    data: 'Final output from Aggregator',
    fields: ['• Rank (1, 2, 3)', '• Business type', '• Confidence score (0-100)', '• Location fit reasoning', '• Target customers', '• Investment estimate', '• Risk level', '• Number of agents who agreed'],
    details: 'Final ranked list based on multi-agent consensus, data validation, and market analysis'
  },
  'ON_O2': {
    title: '📤 Market Analysis',
    data: 'Detailed insights per recommendation',
    fields: ['• Why this specific location works', '• Key Census data supporting the choice', '• 3 location strengths', '• 2 location challenges'],
    details: 'Can include 5-year business survival rates for each recommended industry category'
  },
  'ON_O3': {
    title: '📤 Success Probability',
    data: 'Risk assessment per recommendation',
    fields: ['• Confidence score (0-100)', '• Risk category (low/medium/high)', '• Historical survival rate (if available)'],
    details: 'Success indicators: 80%+ Excellent, 70%+ Good, 60%+ Moderate, 50%+ Challenging, <50% High Risk'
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
    minWidth: '180px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
  },
}

const initialNodes = [
  // INPUT LAYER
  { id: 'ON_I1', data: { label: '📍 User Location\nlat, lng' }, position: { x: 50, y: 50 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #1e3a8a, #1e40af)' } },
  { id: 'ON_I2', data: { label: '📍 User Preferences\nindustry, budget' }, position: { x: 50, y: 180 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #1e3a8a, #1e40af)' } },
  
  // DATA COLLECTION LAYER
  { id: 'ON_D1', data: { label: '🔍 Census Service' }, position: { x: 350, y: 20 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #334155, #475569)' } },
  { id: 'ON_D2', data: { label: '🔍 Detailed Analysis' }, position: { x: 350, y: 120 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #334155, #475569)' } },
  { id: 'ON_D3', data: { label: '🔍 Business Survival' }, position: { x: 350, y: 220 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #334155, #475569)' } },
  
  // RECOMMENDATION AGENTS
  { id: 'ON_A1', data: { label: '🤖 Demographics Agent' }, position: { x: 650, y: 10 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)' } },
  { id: 'ON_A2', data: { label: '🤖 Industry Agent' }, position: { x: 650, y: 110 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)' } },
  { id: 'ON_A3', data: { label: '🤖 Lifestyle Agent' }, position: { x: 650, y: 210 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)' } },
  { id: 'ON_A4', data: { label: '🎯 Aggregator Agent' }, position: { x: 950, y: 100 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)', boxShadow: '0 0 30px rgba(126, 34, 206, 0.5)' } },
  
  // OUTPUT LAYER
  { id: 'ON_O1', data: { label: '📤 Top 3 Business\nRecommendations' }, position: { x: 1250, y: 20 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #166534, #15803d)' } },
  { id: 'ON_O2', data: { label: '📤 Market Analysis\nper recommendation' }, position: { x: 1250, y: 120 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #166534, #15803d)' } },
  { id: 'ON_O3', data: { label: '📤 Success Probability\nper recommendation' }, position: { x: 1250, y: 220 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #166534, #15803d)' } },
]

const initialEdges = [
  // Input to Data Collection
  { id: 'e-I1-D1', source: 'ON_I1', target: 'ON_D1', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-I1-D2', source: 'ON_I1', target: 'ON_D2', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-I2-D3', source: 'ON_I2', target: 'ON_D3', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  
  // Data Collection to Agents
  { id: 'e-D1-A1', source: 'ON_D1', target: 'ON_A1', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-D2-A1', source: 'ON_D2', target: 'ON_A1', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-D1-A2', source: 'ON_D1', target: 'ON_A2', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-D3-A2', source: 'ON_D3', target: 'ON_A2', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-D1-A3', source: 'ON_D1', target: 'ON_A3', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-D2-A3', source: 'ON_D2', target: 'ON_A3', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  
  // Agents to Aggregator
  { id: 'e-A1-A4', source: 'ON_A1', target: 'ON_A4', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  { id: 'e-A2-A4', source: 'ON_A2', target: 'ON_A4', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  { id: 'e-A3-A4', source: 'ON_A3', target: 'ON_A4', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  
  // Aggregator to Outputs
  { id: 'e-A4-O1', source: 'ON_A4', target: 'ON_O1', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
  { id: 'e-A4-O2', source: 'ON_A4', target: 'ON_O2', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
  { id: 'e-A4-O3', source: 'ON_A4', target: 'ON_O3', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
]

export default function OnboardingDiagram() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [tooltip, setTooltip] = useState({ visible: false, content: null, x: 0, y: 0 })
  const [highlightedNodes, setHighlightedNodes] = useState(new Set())
  const [highlightedEdges, setHighlightedEdges] = useState(new Set())

  // Find all predecessor nodes (nodes that lead to this node)
  const findPredecessors = useCallback((nodeId, visited = new Set()) => {
    if (visited.has(nodeId)) return visited
    visited.add(nodeId)
    
    const incomingEdges = initialEdges.filter(edge => edge.target === nodeId)
    incomingEdges.forEach(edge => {
      findPredecessors(edge.source, visited)
    })
    
    return visited
  }, [])

  // Find all successor nodes (nodes that this node leads to)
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
      
      // Adjust horizontal position if tooltip goes off screen
      if (x + tooltipWidth > window.innerWidth) {
        x = event.clientX - tooltipWidth - padding
      }
      
      // Adjust vertical position if tooltip goes off screen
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
    // Only highlight path on hover, no tooltip
    const predecessors = findPredecessors(node.id)
    const successors = findSuccessors(node.id)
    const allHighlighted = new Set([...predecessors, ...successors])
    
    setHighlightedNodes(allHighlighted)
    
    // Highlight edges that connect highlighted nodes
    const edgesToHighlight = new Set()
    initialEdges.forEach(edge => {
      if (allHighlighted.has(edge.source) && allHighlighted.has(edge.target)) {
        edgesToHighlight.add(edge.id)
      }
    })
    setHighlightedEdges(edgesToHighlight)
    
    // Update node styles
    setNodes(nds => nds.map(n => ({
      ...n,
      style: {
        ...n.style,
        opacity: allHighlighted.has(n.id) ? 1 : 0.3,
        filter: allHighlighted.has(n.id) ? 'brightness(1.2)' : 'brightness(0.7)'
      }
    })))
    
    // Update edge styles
    setEdges(eds => eds.map(e => ({
      ...e,
      style: {
        ...e.style,
        opacity: edgesToHighlight.has(e.id) ? 1 : 0.2,
        strokeWidth: edgesToHighlight.has(e.id) ? 3 : 2
      },
      animated: edgesToHighlight.has(e.id)
    })))
  }, [findPredecessors, findSuccessors, setNodes, setEdges])

  const onNodeMouseLeave = useCallback(() => {
    // Keep tooltip visible, only reset highlight
    setHighlightedNodes(new Set())
    setHighlightedEdges(new Set())
    
    // Reset node styles
    setNodes(nds => nds.map(n => ({
      ...n,
      style: {
        ...n.style,
        opacity: 1,
        filter: 'none'
      }
    })))
    
    // Reset edge styles
    setEdges(eds => eds.map(e => ({
      ...e,
      style: {
        ...e.style,
        opacity: 1,
        strokeWidth: 2
      },
      animated: true
    })))
  }, [setNodes, setEdges])

  const onPaneClick = useCallback(() => {
    // Close tooltip when clicking on empty space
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
            if (node.id.includes('I')) return '#1e3a8a'
            if (node.id.includes('D')) return '#334155'
            if (node.id.includes('A')) return '#7e22ce'
            if (node.id.includes('O')) return '#166534'
            return '#475569'
          }}
          maskColor="rgba(0, 0, 0, 0.6)"
        />
      </ReactFlow>
      
      {tooltip.visible && tooltip.content && (
        <div
          style={{
            position: 'fixed',
            left: tooltip.x + 15,
            top: tooltip.y + 15,
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            color: '#fff',
            padding: '16px',
            borderRadius: '8px',
            fontSize: '12px',
            maxWidth: '500px',
            zIndex: 1000,
            pointerEvents: 'none',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.8)',
            lineHeight: '1.5'
          }}
        >
          <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '8px', color: '#60a5fa' }}>
            {tooltip.content.title}
          </div>
          {tooltip.content.function && (
            <div style={{ marginBottom: '6px' }}>
              <span style={{ color: '#f59e0b', fontWeight: '600' }}>Function:</span>{' '}
              <code style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', padding: '2px 6px', borderRadius: '3px' }}>
                {tooltip.content.function}
              </code>
            </div>
          )}
          {tooltip.content.input && (
            <div style={{ marginBottom: '8px' }}>
              <span style={{ color: '#10b981', fontWeight: '600' }}>Input:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '8px' }}>
                {Array.isArray(tooltip.content.input) ? (
                  tooltip.content.input.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '2px' }}>• {item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.input}</span>
                )}
              </div>
            </div>
          )}
          {tooltip.content.computation && (
            <div style={{ marginBottom: '8px' }}>
              <span style={{ color: '#a78bfa', fontWeight: '600' }}>Computation:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '8px' }}>
                {Array.isArray(tooltip.content.computation) ? (
                  tooltip.content.computation.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '2px' }}>{item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.computation}</span>
                )}
              </div>
            </div>
          )}
          {tooltip.content.output && (
            <div style={{ marginBottom: '8px' }}>
              <span style={{ color: '#ec4899', fontWeight: '600' }}>Output:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '8px' }}>
                {Array.isArray(tooltip.content.output) ? (
                  tooltip.content.output.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '2px' }}>{item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.output}</span>
                )}
              </div>
            </div>
          )}
          {tooltip.content.data && (
            <div style={{ marginBottom: '8px' }}>
              <span style={{ color: '#10b981', fontWeight: '600' }}>Data:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '8px' }}>
                {Array.isArray(tooltip.content.data) ? (
                  tooltip.content.data.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '2px' }}>• {item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.data}</span>
                )}
              </div>
            </div>
          )}
          {tooltip.content.fields && (
            <div style={{ marginBottom: '8px' }}>
              <span style={{ color: '#ec4899', fontWeight: '600' }}>Fields:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '8px' }}>
                {Array.isArray(tooltip.content.fields) ? (
                  tooltip.content.fields.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '2px' }}>{item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.fields}</span>
                )}
              </div>
            </div>
          )}
          {tooltip.content.details && (
            <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <span style={{ color: '#9ca3af', fontSize: '11px', fontStyle: 'italic' }}>{tooltip.content.details}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
