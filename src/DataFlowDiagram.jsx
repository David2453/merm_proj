import React, { useState } from 'react'
import MermaidDiagram from './MermaidDiagram'
import DataFlowInteractive from './DataFlowInteractive'

export default function DataFlowDiagram() {
  const [viewMode, setViewMode] = useState('interactive')

  const dataFlowDiagram = `flowchart TD
    Start(["UI - Traffic Generator"]) -->|HTTP Request| Gateway

    subgraph Gateway["🚪 GATEWAY (Go, port 8082)"]
        CheckLock{1. Check Lock?}
        CheckWeight[2. Check Weight]
        Route[3. Route Traffic]
    end

    Gateway --> CheckLock

    CheckLock -->|Traffic Lock = YES| Locked[100% Legacy Only]
    CheckLock -->|Traffic Lock = NO| CheckWeight

    CheckWeight --> Route
    Route --> ShadowMode

    subgraph ShadowMode["MODE: SHADOWING (unlocked)<br/>PARALLEL REQUESTS"]
        Legacy["📦 LEGACY (PHP)<br/>Port: 8080"]
        Modern["✨ MODERN (Go)<br/>Port: 8081"]
    end

    Route --> Legacy
    Route --> Modern

    Legacy -->|Response A| Collect[Collect Responses]
    Modern -->|Response B| Collect

    Collect --> Kafka

    subgraph Kafka["📨 KAFKA"]
        KafkaMsg["Topic: shadow-requests<br/><br/>Message:<br/>{<br/>  tx_id,<br/>  legacy: 200,<br/>  modern: 200,<br/>  latency_ms<br/>}"]
    end

    Kafka --> Arbiter

    subgraph Arbiter["⚖️ ARBITER (Python, port 5000)"]
        Consumes["Consumes:<br/>- shadow-requests"]
        Compares["Compares:<br/>legacy_status == modern_status?"]
        Updates["Updates:<br/>- consistency_score<br/>- total_transactions<br/>- matched_transactions"]

        Consumes --> Compares
        Compares --> Updates
    end

    Updates --> Decision

    subgraph Decision["🧠 DECISION ENGINE<br/>(Every 10 seconds)"]
        CheckScore{Score >= 99%?}
        CheckRollback{Score < 95%?}
        CheckComplete{Weight = 100%?}

        Increase["✅ weight += 10%<br/>POST to Gateway"]
        Rollback["⚠️ weight = 0%<br/>ROLLBACK!"]
        Complete["🎉 MIGRATION<br/>COMPLETE!"]
    end

    Decision --> CheckScore

    CheckScore -->|Yes| CheckComplete
    CheckScore -->|No| CheckRollback

    CheckComplete -->|Yes| Complete
    CheckComplete -->|No| Increase

    CheckRollback -->|Yes| Rollback
    CheckRollback -->|No| Monitor["👀 Monitor - no action"]

    Increase --> Gateway
    Rollback --> Gateway
    Monitor --> Decision
    Complete --> End([End])

    classDef gatewayStyle fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px
    classDef shadowStyle fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef kafkaStyle fill:#e1f5ff,stroke:#01579b,stroke-width:2px
    classDef arbiterStyle fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef decisionStyle fill:#fce4ec,stroke:#880e4f,stroke-width:2px

    class Gateway,CheckLock,CheckWeight,Route gatewayStyle
    class ShadowMode,Legacy,Modern shadowStyle
    class Kafka,KafkaMsg kafkaStyle
    class Arbiter,Consumes,Compares,Updates arbiterStyle
    class Decision,CheckScore,CheckRollback,CheckComplete,Increase,Rollback,Complete decisionStyle`

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#f1f5f9' }}>
        Phoenix Engine - Data Flow & Decision Logic
      </h2>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '20px' }}>
        <button
          onClick={() => setViewMode('interactive')}
          className={viewMode === 'interactive' ? 'tab-btn active' : 'tab-btn'}
          style={{ fontSize: '0.9rem', padding: '10px 20px' }}
        >
          🎯 Interactive View
        </button>
        <button
          onClick={() => setViewMode('diagram')}
          className={viewMode === 'diagram' ? 'tab-btn active' : 'tab-btn'}
          style={{ fontSize: '0.9rem', padding: '10px 20px' }}
        >
          📊 Diagram View
        </button>
      </div>

      <div style={{
        background: 'var(--card)',
        borderRadius: '16px',
        padding: '24px',
        border: '1px solid var(--border)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        marginBottom: '30px'
      }}>
        <h3 style={{
          textAlign: 'center',
          marginBottom: '24px',
          color: 'var(--accent)',
          fontSize: '1.4rem'
        }}>
          End-to-End Request Flow
        </h3>
        {viewMode === 'interactive' ? (
          <DataFlowInteractive />
        ) : (
          <MermaidDiagram code={dataFlowDiagram} />
        )}
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
        marginTop: '30px'
      }}>
        <div style={{
          padding: '24px',
          background: 'linear-gradient(135deg, rgba(27, 94, 32, 0.1), rgba(27, 94, 32, 0.05))',
          borderRadius: '12px',
          border: '2px solid #1b5e20'
        }}>
          <h3 style={{ color: '#1b5e20', marginBottom: '16px' }}>🚪 Step 1: Gateway Processing</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
            <p><strong style={{ color: 'var(--text)' }}>1. Check Traffic Lock:</strong></p>
            <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
              <li>If LOCKED: Route 100% to Legacy (safe mode)</li>
              <li>If UNLOCKED: Proceed to weight check</li>
            </ul>
            <p style={{ marginTop: '12px' }}><strong style={{ color: 'var(--text)' }}>2. Check Weight:</strong></p>
            <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
              <li>Read current weight from Redis (0-100)</li>
              <li>Determine routing percentage</li>
            </ul>
            <p style={{ marginTop: '12px' }}><strong style={{ color: 'var(--text)' }}>3. Route Traffic:</strong></p>
            <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
              <li>Primary: Route based on weight</li>
              <li>Shadow: Duplicate to both services</li>
            </ul>
          </div>
        </div>

        <div style={{
          padding: '24px',
          background: 'linear-gradient(135deg, rgba(230, 81, 0, 0.1), rgba(230, 81, 0, 0.05))',
          borderRadius: '12px',
          border: '2px solid #e65100'
        }}>
          <h3 style={{ color: '#e65100', marginBottom: '16px' }}>⚡ Step 2: Service Execution</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
            <p><strong style={{ color: 'var(--text)' }}>Parallel Processing:</strong></p>
            <p style={{ marginTop: '8px' }}>Both services execute the same request simultaneously:</p>
            <div style={{ marginTop: '12px', backgroundColor: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
              <p style={{ color: '#ef4444', fontWeight: '600' }}>📦 Legacy PHP (Port 8080):</p>
              <ul style={{ marginLeft: '20px', fontSize: '13px', marginTop: '4px' }}>
                <li>Processes with original logic</li>
                <li>May have bugs/rounding errors</li>
                <li>Writes to DB (is_shadow=false)</li>
                <li>Returns Response A</li>
              </ul>
            </div>
            <div style={{ marginTop: '12px', backgroundColor: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
              <p style={{ color: '#10b981', fontWeight: '600' }}>✨ Modern Go (Port 8081):</p>
              <ul style={{ marginLeft: '20px', fontSize: '13px', marginTop: '4px' }}>
                <li>Processes with fixed logic</li>
                <li>High-precision calculations</li>
                <li>Writes to DB (is_shadow=true)</li>
                <li>Returns Response B</li>
              </ul>
            </div>
          </div>
        </div>

        <div style={{
          padding: '24px',
          background: 'linear-gradient(135deg, rgba(1, 87, 155, 0.1), rgba(1, 87, 155, 0.05))',
          borderRadius: '12px',
          border: '2px solid #01579b'
        }}>
          <h3 style={{ color: '#01579b', marginBottom: '16px' }}>📨 Step 3: Kafka Publishing</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
            <p><strong style={{ color: 'var(--text)' }}>Gateway Collects Responses:</strong></p>
            <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
              <li>Response A from Legacy</li>
              <li>Response B from Modern</li>
              <li>Latency measurements</li>
            </ul>
            <p style={{ marginTop: '12px' }}><strong style={{ color: 'var(--text)' }}>Publishes to Kafka:</strong></p>
            <pre style={{
              backgroundColor: 'rgba(0,0,0,0.3)',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '11px',
              marginTop: '8px',
              overflow: 'auto',
              color: '#d1d5db'
            }}>
{`Topic: shadow-requests
{
  "tx_id": "uuid-123",
  "legacy_status": 200,
  "modern_status": 200,
  "legacy_latency": 52,
  "modern_latency": 31
}`}
            </pre>
            <p style={{ marginTop: '12px', fontSize: '13px' }}>
              <strong>Key Benefit:</strong> Async messaging ensures zero client latency impact
            </p>
          </div>
        </div>

        <div style={{
          padding: '24px',
          background: 'linear-gradient(135deg, rgba(74, 20, 140, 0.1), rgba(74, 20, 140, 0.05))',
          borderRadius: '12px',
          border: '2px solid #4a148c'
        }}>
          <h3 style={{ color: '#4a148c', marginBottom: '16px' }}>⚖️ Step 4: Arbiter Analysis</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
            <p><strong style={{ color: 'var(--text)' }}>Consumes Kafka Messages:</strong></p>
            <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
              <li>Reads from shadow-requests topic</li>
              <li>Reads from db-state-updates topic</li>
            </ul>
            <p style={{ marginTop: '12px' }}><strong style={{ color: 'var(--text)' }}>Compares Results:</strong></p>
            <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
              <li>Status codes: legacy_status == modern_status?</li>
              <li>Database states: Query PostgreSQL for comparison</li>
              <li>Response bodies (if configured)</li>
            </ul>
            <p style={{ marginTop: '12px' }}><strong style={{ color: 'var(--text)' }}>Updates Metrics:</strong></p>
            <ul style={{ marginLeft: '20px', marginTop: '8px' }}>
              <li>total_transactions++</li>
              <li>matched_transactions++ (if match)</li>
              <li>consistency_score = (matched/total) × 100</li>
              <li>Store in Redis</li>
            </ul>
          </div>
        </div>

        <div style={{
          padding: '24px',
          background: 'linear-gradient(135deg, rgba(136, 14, 79, 0.1), rgba(136, 14, 79, 0.05))',
          borderRadius: '12px',
          border: '2px solid #880e4f'
        }}>
          <h3 style={{ color: '#880e4f', marginBottom: '16px' }}>🧠 Step 5: Decision Engine</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8', fontSize: '14px' }}>
            <p><strong style={{ color: 'var(--text)' }}>Runs Every 10 Seconds:</strong></p>
            <div style={{ marginTop: '12px', fontFamily: 'monospace', backgroundColor: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
              <p style={{ color: '#10b981' }}>✅ If score ≥ 99%:</p>
              <ul style={{ marginLeft: '20px', fontSize: '12px', marginTop: '4px' }}>
                <li>If weight &lt; 100%: weight += 10%</li>
                <li>If weight = 100%: MIGRATION COMPLETE 🎉</li>
                <li>POST /admin/set-weight to Gateway</li>
              </ul>
            </div>
            <div style={{ marginTop: '12px', fontFamily: 'monospace', backgroundColor: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
              <p style={{ color: '#f59e0b' }}>👀 If 95% ≤ score &lt; 99%:</p>
              <ul style={{ marginLeft: '20px', fontSize: '12px', marginTop: '4px' }}>
                <li>Monitor - no action taken</li>
                <li>Wait for more data</li>
              </ul>
            </div>
            <div style={{ marginTop: '12px', fontFamily: 'monospace', backgroundColor: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
              <p style={{ color: '#dc2626' }}>⚠️ If score &lt; 95%:</p>
              <ul style={{ marginLeft: '20px', fontSize: '12px', marginTop: '4px' }}>
                <li>IMMEDIATE ROLLBACK!</li>
                <li>weight = 0%</li>
                <li>POST /admin/set-weight to Gateway</li>
                <li>All traffic returns to Legacy</li>
              </ul>
            </div>
          </div>
        </div>

        <div style={{
          padding: '24px',
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(59, 130, 246, 0.05))',
          borderRadius: '12px',
          border: '2px solid #3b82f6'
        }}>
          <h3 style={{ color: '#3b82f6', marginBottom: '16px' }}>🔄 Continuous Loop</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
            <p><strong style={{ color: 'var(--text)' }}>The system runs in a continuous loop:</strong></p>
            <ol style={{ marginLeft: '20px', marginTop: '12px', fontSize: '14px' }}>
              <li>Gateway routes traffic based on current weight</li>
              <li>Both services process & respond</li>
              <li>Gateway publishes to Kafka</li>
              <li>Arbiter consumes & analyzes</li>
              <li>Decision engine updates weight</li>
              <li>Repeat until migration complete (100%)</li>
            </ol>
            <p style={{ marginTop: '16px', padding: '12px', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px' }}>
              <strong style={{ color: '#60a5fa' }}>🎯 Zero-Touch Migration:</strong><br/>
              <span style={{ fontSize: '13px' }}>
                No manual intervention needed. System autonomously validates, promotes, and rolls back as needed.
              </span>
            </p>
          </div>
        </div>
      </div>

      <div style={{
        marginTop: '40px',
        padding: '24px',
        background: 'var(--card)',
        borderRadius: '12px',
        border: '1px solid var(--border)'
      }}>
        <h3 style={{ color: 'var(--accent)', marginBottom: '16px' }}>📊 Traffic Patterns by Phase</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '16px',
          marginTop: '16px'
        }}>
          <div style={{ padding: '16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid #dc2626' }}>
            <p style={{ fontWeight: '600', color: '#ef4444', marginBottom: '8px' }}>🔴 Phase 1: Shadow (0%)</p>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              Legacy: 100% real traffic<br/>
              Modern: 100% shadow copies<br/>
              Risk: None (Modern not serving users)
            </p>
          </div>
          <div style={{ padding: '16px', backgroundColor: 'rgba(251, 146, 60, 0.1)', borderRadius: '8px', border: '1px solid #ea580c' }}>
            <p style={{ fontWeight: '600', color: '#f97316', marginBottom: '8px' }}>🟠 Phase 2: Canary (10-50%)</p>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              Legacy: 90-50% real traffic<br/>
              Modern: 10-50% real traffic<br/>
              Risk: Low (gradual rollout)
            </p>
          </div>
          <div style={{ padding: '16px', backgroundColor: 'rgba(234, 179, 8, 0.1)', borderRadius: '8px', border: '1px solid #ca8a04' }}>
            <p style={{ fontWeight: '600', color: '#eab308', marginBottom: '8px' }}>🟡 Phase 3: Majority (60-90%)</p>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              Legacy: 40-10% real traffic<br/>
              Modern: 60-90% real traffic<br/>
              Risk: Medium (majority on new)
            </p>
          </div>
          <div style={{ padding: '16px', backgroundColor: 'rgba(34, 197, 94, 0.1)', borderRadius: '8px', border: '1px solid #16a34a' }}>
            <p style={{ fontWeight: '600', color: '#22c55e', marginBottom: '8px' }}>🟢 Phase 4: Complete (100%)</p>
            <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
              Legacy: Decommissioned<br/>
              Modern: 100% real traffic<br/>
              Risk: None (proven reliable)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
