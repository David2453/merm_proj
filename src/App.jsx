import React, { useState } from 'react'
import AgentOrchestrationDiagram from './AgentOrchestrationDiagram'
import ArbiterFlowDiagram from './ArbiterFlowDiagram'
import SystemArchitecture from './SystemArchitecture'
import DataFlowDiagram from './DataFlowDiagram'

export default function App() {
  const [currentView, setCurrentView] = useState('orchestration')

  return (
    <div className="container">
      <header>
        <h1 style={{
          margin: '0 0 8px 0',
          fontSize: '2.5rem',
          fontWeight: 700,
          background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          textAlign: 'center'
        }}>
          Phoenix Engine
        </h1>
        <p className="subtitle" style={{ textAlign: 'center' }}>
          AI-Powered PHP Monolith to Microservices Migration
        </p>

        <nav className="tab-navigation">
          <button
            className={currentView === 'orchestration' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setCurrentView('orchestration')}
          >
            🤖 Agent Orchestration
          </button>
          <button
            className={currentView === 'arbiter' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setCurrentView('arbiter')}
          >
            ⚖️ Arbiter & Shadow Traffic
          </button>
          <button
            className={currentView === 'architecture' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setCurrentView('architecture')}
          >
            🏗️ System Architecture
          </button>
          <button
            className={currentView === 'dataflow' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => setCurrentView('dataflow')}
          >
            🔄 Data Flow
          </button>
        </nav>
      </header>

      <main className="view-container">
        {currentView === 'orchestration' && (
          <section className="diagram-view">
            <AgentOrchestrationDiagram />
          </section>
        )}

        {currentView === 'arbiter' && (
          <section className="diagram-view">
            <div style={{ padding: '20px' }}>
              <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#f1f5f9' }}>
                Arbiter Decision Engine & Shadow Traffic System
              </h2>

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
                  Interactive Traffic Flow
                </h3>
                <ArbiterFlowDiagram />
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
                gap: '24px',
                marginTop: '30px'
              }}>
                <div style={{
                  padding: '24px',
                  background: 'var(--card)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}>
                  <h3 style={{ color: 'var(--accent)', marginBottom: '16px' }}>⚖️ Arbiter Decision Logic</h3>
                  <div style={{ color: 'var(--muted)', lineHeight: '1.8', fontFamily: 'monospace', fontSize: '13px' }}>
                    <p><strong style={{ color: 'var(--text)' }}>Every 10 seconds:</strong></p>
                    <ol style={{ marginLeft: '20px', marginTop: '10px' }}>
                      <li>Read from Redis: total_transactions, matched_transactions</li>
                      <li>Calculate: score = (matched / total) × 100</li>
                      <li style={{ marginTop: '10px' }}>If samples &lt; 10: ⏳ Wait for more data</li>
                      <li style={{ marginTop: '10px' }}>If score ≥ 99%:
                        <ul style={{ marginLeft: '20px', marginTop: '5px' }}>
                          <li>new_weight = current + 10%</li>
                          <li>POST to Gateway: /admin/set-weight</li>
                          <li>Save to Redis</li>
                        </ul>
                      </li>
                      <li style={{ marginTop: '10px' }}>If score &lt; 95%:
                        <ul style={{ marginLeft: '20px', marginTop: '5px' }}>
                          <li>❌ ROLLBACK: weight = 0%</li>
                          <li>POST to Gateway: /admin/set-weight</li>
                        </ul>
                      </li>
                      <li style={{ marginTop: '10px' }}>If weight = 100%:
                        <ul style={{ marginLeft: '20px', marginTop: '5px' }}>
                          <li>🎉 migration_status = "complete"</li>
                        </ul>
                      </li>
                    </ol>
                  </div>
                </div>

                <div style={{
                  padding: '24px',
                  background: 'var(--card)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}>
                  <h3 style={{ color: 'var(--accent)', marginBottom: '16px' }}>📨 Kafka Message Format</h3>
                  <div style={{ color: 'var(--muted)', lineHeight: '1.6' }}>
                    <p style={{ marginBottom: '12px' }}><strong style={{ color: 'var(--text)' }}>Topic:</strong> shadow-requests</p>
                    <pre style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.3)',
                      padding: '14px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      overflow: 'auto',
                      color: '#d1d5db'
                    }}>
{`{
  "transaction_id": "uuid-xxx",
  "service_type": "php",
  "legacy_status": 200,
  "modern_status": 200,
  "legacy_latency": 0.052,
  "modern_latency": 0.031,
  "mode": "shadowing",
  "weight": 0.10,
  "primary_target": "legacy"
}`}
                    </pre>
                  </div>
                </div>

                <div style={{
                  padding: '24px',
                  background: 'var(--card)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}>
                  <h3 style={{ color: 'var(--accent)', marginBottom: '16px' }}>🚦 Migration Phases</h3>
                  <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
                    <div style={{ marginBottom: '12px' }}>
                      <strong style={{ color: '#ef4444' }}>Phase 1: Shadow Testing (0%)</strong>
                      <p style={{ fontSize: '13px', marginTop: '4px' }}>All traffic to Legacy, Modern receives copies</p>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <strong style={{ color: '#f59e0b' }}>Phase 2: Canary (10-90%)</strong>
                      <p style={{ fontSize: '13px', marginTop: '4px' }}>Gradual rollout, +10% every cycle if score ≥99%</p>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <strong style={{ color: '#10b981' }}>Phase 3: Complete (100%)</strong>
                      <p style={{ fontSize: '13px', marginTop: '4px' }}>All traffic to Modern, Legacy decommissioned</p>
                    </div>
                    <div>
                      <strong style={{ color: '#dc2626' }}>Rollback: Auto-trigger</strong>
                      <p style={{ fontSize: '13px', marginTop: '4px' }}>If consistency &lt;95%, instant rollback to 0%</p>
                    </div>
                  </div>
                </div>

                <div style={{
                  padding: '24px',
                  background: 'var(--card)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}>
                  <h3 style={{ color: 'var(--accent)', marginBottom: '16px' }}>🎯 Key Features</h3>
                  <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
                    <ul style={{ marginLeft: '20px' }}>
                      <li><strong style={{ color: 'var(--text)' }}>Zero-Touch Migration:</strong> Fully automated decision making</li>
                      <li style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>Shadow Testing:</strong> Validate before switching traffic</li>
                      <li style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>Gradual Rollout:</strong> Canary deployment with automatic promotion</li>
                      <li style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>Auto Rollback:</strong> Instant revert on failures</li>
                      <li style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>Real-time Metrics:</strong> Redis-backed consistency tracking</li>
                      <li style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>Async Processing:</strong> Kafka ensures no client latency impact</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {currentView === 'architecture' && (
          <section className="diagram-view">
            <SystemArchitecture />
          </section>
        )}

        {currentView === 'dataflow' && (
          <section className="diagram-view">
            <DataFlowDiagram />
          </section>
        )}
      </main>
    </div>
  )
}
