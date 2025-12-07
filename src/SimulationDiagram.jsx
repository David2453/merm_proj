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
  'SIM_I1': {
    title: '📥 Player Decisions',
    input: ['Pricing strategy (premium/competitive/discount)', 'Product price modifier (0.7-1.5)', 'Marketing spend ($)', 'Quality level (basic/standard/premium)', 'Target employee count', 'Average hourly wage ($/hour)', 'Inventory strategy (minimal/balanced/abundant)', 'Working hours per week'],
    usage: ['Pricing → affects customer satisfaction & acquisition', 'Marketing → influences Bass Diffusion acquisition rate', 'Quality → impacts customer satisfaction score', 'Employees & wages → drives labor costs & productivity', 'Inventory → adjusts COGS multiplier'],
    details: 'Player controls that directly influence customer behavior, operational costs, and business performance'
  },
  'SIM_I2': {
    title: '📥 Previous Month State',
    fields: ['Revenue ($)', 'Profit ($)', 'Total active customers', 'Cash balance ($)'],
    usage: ['Customers → retention & churn calculations, Bass Diffusion base', 'Cash balance → opening balance for financial analysis', 'Revenue & profit → growth rate calculations, risk adjustments'],
    details: 'Historical state from last month used to calculate growth trends and continuity'
  },
  'SIM_I3': {
    title: '📥 External Data',
    sources: ['Census data (from analyze_area_detailed)', 'Survival rates (from business_survival_service)', 'Google Trends data (from Python backend)', 'Location details (lat, lng, address, neighborhood, county)', 'Business type & current date'],
    details: 'Backend data providing demographic context, industry benchmarks, and market trends'
  },
  'SIM_P1': {
    title: '🎯 Market Context Agent',
    model: 'GPT-4o-mini (qualitative insights)',
    execution: 'Sequential - PHASE 1',
    input: ['Business type & location', 'Census demographics', 'Survival data', 'Historical performance'],
    computation: ['• Industry saturation (0-100%): Reilly\'s Law + competitor density', '• Market capacity: population × penetration × affordability', '• Economic climate: thresholds based on income & poverty', '• Market risk (0-100): survival + saturation + income penalties', '• Market share potential (0-1): competition adjusted', '• Market growth rate (%)'],
    output: ['• Economic climate classification', '• Industry saturation %', '• Market risk level', '• 5-year survival benchmark', '• Estimated survival (risk-adjusted)', '• Recommended strategy', '• Market trends (3)'],
    details: 'Foundation agent that sets market context for all downstream calculations. Pure math + LLM insights.'
  },
  'SIM_P2A': {
    title: '🌍 Events Agent',
    model: 'None (Monte Carlo selection)',
    execution: 'Parallel with Trends Agent',
    input: ['Business type & location', 'Census demographics', 'Current month & year'],
    computation: ['• Monte Carlo event selection from templates', '• Seasonal multipliers (winter storms, summer tourism)', '• Demographic filters (income, education thresholds)', '• Business type relevance weighting', '• Probability-based event triggering (5% NYC Restaurant Week, etc.)'],
    output: ['• Event name', '• Customer impact % (-50 to +50)', '• Relevance flag', '• Impact description'],
    details: 'Generates random events like "NYC Restaurant Week" (+15% customers) or "Winter Storm" (-20% customers)'
  },
  'SIM_P2B': {
    title: '🌍 Trends Agent',
    model: 'GPT-4o (narrative only)',
    execution: 'Parallel with Events Agent',
    input: ['Business type & location', 'Google Trends data', 'Current month & year'],
    computation: ['• Trend impact score (-100 to +100): MACD-like formula', '• Sentiment classification: aggregate impact scores', '• Confidence level: based on data quality & interest', '• Market momentum: MACD + RSI indicators', '• Actionable insights: formula-based recommendations'],
    output: ['• Main trend (name, score, relevance, description)', '• Secondary trends (max 2)', '• Overall sentiment', '• Market momentum', '• Confidence level'],
    details: 'Analyzes Google Trends using MACD/RSI technical indicators to identify market opportunities and risks'
  },
  'SIM_P3A': {
    title: '💼 Supplier Agent',
    model: 'GPT-4o-mini (qualitative insights)',
    execution: 'Parallel with Competition & Employee',
    input: ['Business type & location', 'Square footage', 'Current revenue', 'Months in business', 'Inventory strategy'],
    computation: ['• Dynamic utilities: base × seasonal × borough × business type', '• Volume COGS: base rate × (1 - volume discount 0-10%)', '• Base COGS by type: Restaurant 32%, Coffee 35%, Retail 50%, Services 15%', '• Relationship discount: up to 15% after 30 months', '• Energy consumption: sqft × rate × seasonal factor'],
    output: ['• Supplier availability status', '• Monthly costs: inventory ($), supplies ($), utilities ($)', '• Price volatility level', '• Supplier reliability (0-100)', '• Cost optimization tips (3)', '• Seasonal adjustments (15-30% increase)'],
    details: 'Calculates COGS with volume discounts and seasonal utility adjustments. Utilities +20-30% in summer/winter.'
  },
  'SIM_P3B': {
    title: '💼 Competition Agent',
    model: 'GPT-4o-mini (qualitative insights)',
    execution: 'Parallel with Supplier & Employee',
    input: ['Business type & location', 'Census data', 'Market context (saturation, climate)', 'Current month'],
    computation: ['• Competitor count: base × (population/10k) × (1 + saturation/100)', '• HHI index: 10,000 / competitors (concentration measure)', '• Competitive intensity (0-100): weighted competitors + HHI + saturation', '• Entry probability (0-1): economy + saturation + margins + barriers', '• Expected exits: competitors × monthly exit rate × climate multiplier'],
    output: ['• Total competitors (updated)', '• Competitors closing this month', '• New entrants (0 or 1)', '• Market space status', '• Pricing pressure level', '• Competitor actions (1-5)', '• Your competitive advantages (2-3)', '• Threats (2-3)'],
    details: 'Uses Herfindahl-Hirschman Index (HHI) to measure market concentration. HHI <1500 = competitive, >2500 = concentrated.'
  },
  'SIM_P3C': {
    title: '💼 Employee Agent',
    model: 'None (100% pure math)',
    execution: 'Parallel with Supplier & Competition',
    input: ['Number of employees', 'Monthly salary per employee ($)', 'Customers served', 'Market median income ($)'],
    computation: ['• Ideal load: 75 customers/day × 30 = 2,250/month per employee', '• Productivity score (0-100): (actual / ideal) × 100, adjusted by turnover', '• Salary morale: (employee salary / market median) × 80', '• Workload morale: 50-95 based on load ratio (<0.8 underworked, >1.2 overworked)', '• Final morale: 60% salary + 40% workload', '• Turnover rate: base × (1 + (70-morale)/70), range 15-95%', '• Departures: employees × (turnover/12)', '• Replacement cost: 150% of annual salary', '• Productivity loss: 30% per departure', '• Revenue multiplier: 0.8-1.2x based on morale'],
    output: ['• Total employees', '• Total salaries ($)', '• Productivity score (0-100)', '• Morale (0-100)', '• Overworked flag', '• Annual turnover rate (%)', '• Expected departures this month', '• Replacement cost per employee ($)', '• Total turnover cost ($)', '• Productivity loss multiplier', '• Engagement revenue multiplier (0.8-1.2x)'],
    details: 'Pure mathematical model. High morale (90) → 15% turnover, 1.15x revenue. Low morale (30) → 95% turnover, 0.85x revenue.'
  },
  'SIM_P4': {
    title: '👥 Customer Behavior Agent',
    model: 'GPT-4o-mini (segmentation narrative)',
    execution: 'Sequential - awaits ALL Phase 2 & 3 outputs',
    input: ['9 dependencies: business type, location, census, market context, competition, events, trends, supplier, employee data, player decisions, previous customers'],
    computation: ['• Market penetration: base × density × income × seasonal × competition', '• Total potential: population × penetration', '• Affordability tiers: <1% spend = 100% market, >5% = 10% (luxury)', '• Service capacity: customers/employee vs optimal (60-100)', '• Capacity penalties: >150% = -30 satisfaction, >120% = -20', '• Customer satisfaction (0-100): quality×0.7 + price×0.3 + capacity + morale + affordability', '• Churn rate: base × competition × price stress × (1-satisfaction) × climate', '• Retention: 1 - churn', '• Returning: previous × retention', '• New customers: Bass Diffusion (p=0.03+marketing, q=0.38)', '• Hard capacity cap: employees × optimal × 1.5', '• Quality rejection: if >130% capacity, reject up to 80%', '• CLV: (avg spend × frequency × 12) × (retention / (1 + discount - retention))', '• Customer lifespan: 1 / churn (months)'],
    output: ['• Total potential customers', '• New acquired (capacity-limited)', '• Returning customers', '• Churned customers', '• Total active', '• Customer segments (3): high-spenders, regulars, occasionals', '• Acquisition channels (4)', '• Loyalty rate (%)', '• Churn rate (%)', '• CLV ($)', '• Avg transaction value ($)', '• Avg visit frequency (per month)', '• Behavioral insights (3)', '• Seasonal demand adjustment'],
    details: 'MOST CRITICAL AGENT - determines revenue directly. Uses Bass Diffusion Model for acquisition. Hard capacity limits prevent unrealistic growth.'
  },
  'SIM_P5A': {
    title: '💰 Financial Agent',
    model: 'None (100% pure math)',
    execution: 'Parallel with Report Agent',
    input: ['Total revenue (from Customer Agent)', 'Labor cost (Employee)', 'Inventory & utilities (Supplier)', 'Rent (by county)', 'Marketing spend', 'Previous cash balance', 'Historical data'],
    computation: ['• P&L: revenue, total costs, gross profit, operating expenses, net profit, margin %', '• Cash flow: opening + revenue - costs = closing', '• Burn rate: cash out - cash in (positive = losing money)', '• Growth rates: ((current - previous) / previous) × 100', '• Cash runway: closing balance / burn rate (months)', '• Health score (0-100): weighted profit margin (30%) + runway (30%) + growth (25%) + cash (15%)', '• Revenue forecast: linear regression (if ≥3 months history)', '• Cash runway forecast: regression on balance', '• Break-even: fixed costs / (1 - variable cost %)', '• Alerts: runway <3mo, negative margin, high labor %'],
    output: ['• P&L statement', '• Cost breakdown (labor, inventory, rent, utilities, marketing, other)', '• Cash flow (opening, in, out, closing, burn rate)', '• Health metrics (growth rates, runway, health score)', '• Forecasts: 3-month revenue, cash runway, break-even', '• Financial alerts'],
    details: 'Pure financial analysis with linear regression forecasting. Generates alerts for critical thresholds (cash <3 months, etc.)'
  },
  'SIM_P5B': {
    title: '💰 Report Agent',
    model: 'GPT-4o (narrative synthesis)',
    execution: 'Parallel with Financial Agent',
    input: ['ALL agent outputs + RAG historical context', 'Recent months performance', 'Similar situations', 'Performance trends'],
    computation: ['• LLM synthesizes all calculated data into narrative', '• No new math - only storytelling', '• Compares current to historical patterns', '• Identifies trends and patterns', '• Generates actionable recommendations'],
    output: ['• Executive summary (2-3 sentences)', '• Financial highlights (revenue, profit narratives)', '• Performance analysis (wins, challenges, trends)', '• Market insights (customer, competition, external factors)', '• Recommendations (3-5): category, priority, action, impact, reasoning', '• Next month outlook (trend, opportunities, risks)'],
    details: '100% LLM narrative synthesis. No new calculations - tells the story of all the math from other agents.'
  },
  'SIM_O1': {
    title: '📤 Monthly Financial Statement',
    source: 'Financial Agent',
    fields: ['• P&L: revenue, costs, gross profit, operating expenses, net profit, margin %', '• Cost breakdown: labor, inventory, rent, utilities, marketing, other', '• Cash flow: opening/closing balance, burn rate'],
    details: 'Complete financial snapshot for the month'
  },
  'SIM_O2': {
    title: '📤 Customer Metrics & Growth',
    source: 'Customer Agent',
    fields: ['• Active customers (total, new, returning, churned)', '• Loyalty & churn rates (%)', '• CLV ($)', '• Transaction value & visit frequency', '• Customer segments (3)'],
    details: 'Customer acquisition, retention, and value metrics'
  },
  'SIM_O3': {
    title: '📤 Executive Report',
    source: 'Report Agent',
    fields: ['• Executive summary', '• Performance analysis (wins, challenges, trends)', '• Recommendations (3-5 prioritized actions)', '• Next month outlook (opportunities & risks)'],
    details: 'High-level narrative report with actionable insights'
  },
  'SIM_O4': {
    title: '📤 Survival Score & Risk',
    source: 'Market Context + Financial Agents',
    fields: ['• Market risk level', '• Industry 5-year survival (%)', '• Your estimated survival (adjusted %)', '• Financial health score (0-100)', '• Cash runway (months)', '• Risk factors & alerts'],
    details: 'Survival probability based on industry benchmarks and your performance'
  },
  'SIM_O5': {
    title: '📤 Updated State',
    source: 'Aggregate all outputs',
    fields: ['• Month & year', '• Cash balance (→ next opening)', '• Total customers (→ next retention base)', '• Revenue & profit (for trends)', '• Employee count', '• All metrics for RAG storage'],
    details: 'State saved to RAG and used as input for next month simulation'
  }
}

const nodeDefaults = {
  style: {
    padding: '16px',
    borderRadius: '12px',
    border: '2px solid rgba(255, 255, 255, 0.2)',
    fontSize: '13px',
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    minWidth: '170px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
  },
}

const initialNodes = [
  // INPUT LAYER
  { id: 'SIM_I1', data: { label: '📥 Player Decisions' }, position: { x: 50, y: 30 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #1e3a8a, #1e40af)' } },
  { id: 'SIM_I2', data: { label: '📥 Previous Month State' }, position: { x: 50, y: 150 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #1e3a8a, #1e40af)' } },
  { id: 'SIM_I3', data: { label: '📥 External Data' }, position: { x: 50, y: 270 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #1e3a8a, #1e40af)' } },
  
  // PHASE 1: CONTEXT
  { id: 'SIM_P1', data: { label: '🤖 Market Context Agent' }, position: { x: 350, y: 140 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)', boxShadow: '0 0 30px rgba(126, 34, 206, 0.5)' } },
  
  // PHASE 2: EXTERNAL FACTORS
  { id: 'SIM_P2A', data: { label: '🤖 Events Agent' }, position: { x: 650, y: 50 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)' } },
  { id: 'SIM_P2B', data: { label: '🤖 Trends Agent' }, position: { x: 650, y: 230 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)' } },
  
  // PHASE 3: MARKET DYNAMICS
  { id: 'SIM_P3A', data: { label: '🤖 Supplier Agent' }, position: { x: 650, y: 0 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)' } },
  { id: 'SIM_P3B', data: { label: '🤖 Competition Agent' }, position: { x: 650, y: 140 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)' } },
  { id: 'SIM_P3C', data: { label: '🤖 Employee Agent' }, position: { x: 650, y: 280 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)' } },
  
  // PHASE 4: CUSTOMER
  { id: 'SIM_P4', data: { label: '🤖 Customer Behavior Agent' }, position: { x: 950, y: 120 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)', boxShadow: '0 0 30px rgba(126, 34, 206, 0.5)' } },
  
  // PHASE 5: FINANCIAL
  { id: 'SIM_P5A', data: { label: '🤖 Financial Agent' }, position: { x: 1250, y: 80 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)' } },
  { id: 'SIM_P5B', data: { label: '🤖 Report Agent' }, position: { x: 1250, y: 200 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #7e22ce, #a855f7)' } },
  
  // OUTPUT LAYER
  { id: 'SIM_O1', data: { label: '📤 Monthly Financial Statement' }, position: { x: 1550, y: 10 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #166534, #15803d)' } },
  { id: 'SIM_O2', data: { label: '📤 Customer Metrics & Growth' }, position: { x: 1550, y: 90 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #166534, #15803d)' } },
  { id: 'SIM_O3', data: { label: '📤 Executive Report' }, position: { x: 1550, y: 170 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #166534, #15803d)' } },
  { id: 'SIM_O4', data: { label: '📤 Survival Score & Risk' }, position: { x: 1550, y: 250 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #166534, #15803d)' } },
  { id: 'SIM_O5', data: { label: '📤 Updated State' }, position: { x: 1550, y: 330 }, sourcePosition: Position.Right, targetPosition: Position.Left, style: { ...nodeDefaults.style, background: 'linear-gradient(135deg, #166534, #15803d)' } },
]

const initialEdges = [
  // Input connections
  { id: 'e-I1-P4', source: 'SIM_I1', target: 'SIM_P4', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-I2-P1', source: 'SIM_I2', target: 'SIM_P1', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-I2-P4', source: 'SIM_I2', target: 'SIM_P4', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-I2-P5A', source: 'SIM_I2', target: 'SIM_P5A', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-I3-P1', source: 'SIM_I3', target: 'SIM_P1', animated: true, style: { stroke: '#60a5fa', strokeWidth: 2 } },
  
  // Phase 1 to Phase 2
  { id: 'e-P1-P2A', source: 'SIM_P1', target: 'SIM_P2A', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  { id: 'e-P1-P2B', source: 'SIM_P1', target: 'SIM_P2B', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  
  // Phase 1 to Phase 3
  { id: 'e-P1-P3A', source: 'SIM_P1', target: 'SIM_P3A', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  { id: 'e-P1-P3B', source: 'SIM_P1', target: 'SIM_P3B', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  { id: 'e-P1-P3C', source: 'SIM_P1', target: 'SIM_P3C', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  
  // Phase 2 & 3 to Phase 4
  { id: 'e-P2A-P4', source: 'SIM_P2A', target: 'SIM_P4', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: 'e-P2B-P4', source: 'SIM_P2B', target: 'SIM_P4', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: 'e-P3A-P4', source: 'SIM_P3A', target: 'SIM_P4', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: 'e-P3B-P4', source: 'SIM_P3B', target: 'SIM_P4', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: 'e-P3C-P4', source: 'SIM_P3C', target: 'SIM_P4', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  
  // Phase 4 to Phase 5
  { id: 'e-P4-P5A', source: 'SIM_P4', target: 'SIM_P5A', animated: true, style: { stroke: '#ec4899', strokeWidth: 2 } },
  { id: 'e-P4-P5B', source: 'SIM_P4', target: 'SIM_P5B', animated: true, style: { stroke: '#ec4899', strokeWidth: 2 } },
  
  // All agents to Report
  { id: 'e-P1-P5B', source: 'SIM_P1', target: 'SIM_P5B', animated: true, style: { stroke: '#64748b', strokeWidth: 1.5 } },
  { id: 'e-P2A-P5B', source: 'SIM_P2A', target: 'SIM_P5B', animated: true, style: { stroke: '#64748b', strokeWidth: 1.5 } },
  { id: 'e-P2B-P5B', source: 'SIM_P2B', target: 'SIM_P5B', animated: true, style: { stroke: '#64748b', strokeWidth: 1.5 } },
  { id: 'e-P3A-P5B', source: 'SIM_P3A', target: 'SIM_P5B', animated: true, style: { stroke: '#64748b', strokeWidth: 1.5 } },
  { id: 'e-P3B-P5B', source: 'SIM_P3B', target: 'SIM_P5B', animated: true, style: { stroke: '#64748b', strokeWidth: 1.5 } },
  { id: 'e-P3C-P5B', source: 'SIM_P3C', target: 'SIM_P5B', animated: true, style: { stroke: '#64748b', strokeWidth: 1.5 } },
  
  // Phase 5 to Outputs
  { id: 'e-P5A-O1', source: 'SIM_P5A', target: 'SIM_O1', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
  { id: 'e-P5A-O5', source: 'SIM_P5A', target: 'SIM_O5', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
  { id: 'e-P4-O2', source: 'SIM_P4', target: 'SIM_O2', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
  { id: 'e-P5B-O3', source: 'SIM_P5B', target: 'SIM_O3', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
  { id: 'e-P5B-O4', source: 'SIM_P5B', target: 'SIM_O4', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
]

export default function SimulationDiagram() {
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
    <div style={{ width: '100%', height: '850px', position: 'relative' }}>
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
            if (node.id.includes('P')) return '#7e22ce'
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
            maxWidth: '550px',
            maxHeight: '80vh',
            overflowY: 'auto',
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
          {tooltip.content.model && (
            <div style={{ marginBottom: '6px' }}>
              <span style={{ color: '#f59e0b', fontWeight: '600' }}>Model:</span>{' '}
              <span style={{ color: '#d1d5db' }}>{tooltip.content.model}</span>
            </div>
          )}
          {tooltip.content.execution && (
            <div style={{ marginBottom: '6px' }}>
              <span style={{ color: '#f59e0b', fontWeight: '600' }}>Execution:</span>{' '}
              <span style={{ color: '#d1d5db' }}>{tooltip.content.execution}</span>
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
          {tooltip.content.sources && (
            <div style={{ marginBottom: '8px' }}>
              <span style={{ color: '#10b981', fontWeight: '600' }}>Sources:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '8px' }}>
                {Array.isArray(tooltip.content.sources) ? (
                  tooltip.content.sources.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '2px' }}>• {item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.sources}</span>
                )}
              </div>
            </div>
          )}
          {tooltip.content.usage && (
            <div style={{ marginBottom: '8px' }}>
              <span style={{ color: '#ec4899', fontWeight: '600' }}>Usage:</span>
              <div style={{ color: '#d1d5db', marginTop: '4px', paddingLeft: '8px' }}>
                {Array.isArray(tooltip.content.usage) ? (
                  tooltip.content.usage.map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '2px' }}>• {item}</div>
                  ))
                ) : (
                  <span>{tooltip.content.usage}</span>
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
          {tooltip.content.source && (
            <div style={{ marginBottom: '6px' }}>
              <span style={{ color: '#10b981', fontWeight: '600' }}>Source:</span>{' '}
              <span style={{ color: '#d1d5db' }}>{tooltip.content.source}</span>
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
