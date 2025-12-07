import React, { useState } from 'react'
import MermaidDiagram from './MermaidDiagram'
import SystemArchitectureFlow from './SystemArchitectureFlow'

export default function SystemArchitecture() {
  const [viewMode, setViewMode] = useState('interactive')

  const architectureDiagram = `graph TB
    subgraph External["🌐 External Layer"]
        User["👤 User/Client"]
        UI["🖥️ agents-orchestrator UI<br/>(Next.js - Port 3000)"]
    end

    subgraph Infrastructure["⚙️ Infrastructure Services"]
        Zookeeper["📋 Zookeeper<br/>Port: 2181"]
        Kafka["📨 Kafka Message Queue<br/>Port: 9092<br/>Topics: shadow-requests, db-state-updates"]
        Redis["💾 Redis Cache<br/>Port: 6379<br/>Stores: weights, scores, state"]
        Database["🗄️ PostgreSQL Database<br/>Port: 5432<br/>phoenix_db"]
    end

    subgraph Gateway["🚪 Gateway Layer (Go)"]
        GW["🔀 Phoenix Gateway<br/>Port: 8082<br/><br/>Routes:<br/>POST /php/transfer<br/>POST /python/transfer<br/>POST /admin/set-weight<br/>GET /admin/status"]
    end

    subgraph Services["🔧 Service Layer"]
        Legacy["📦 Legacy PHP Monolith<br/>(phoenix-legacy)<br/>Port: 8081<br/><br/>Contains bugs:<br/>- Floating point rounding<br/>- Business logic errors"]
        Modern["✨ Modern Go Microservice<br/>(phoenix-modern)<br/>Port: 8080<br/><br/>Fixed version:<br/>- High-precision math<br/>- Corrected logic<br/>- Kafka-enabled"]
    end

    subgraph DecisionEngine["🧠 Decision Engine"]
        Arbiter["⚖️ Arbiter Service<br/>(Python - Flask)<br/>Port: 5000<br/><br/>Endpoints:<br/>GET /status<br/>POST /reset<br/>GET /health<br/><br/>Functions:<br/>- Kafka consumer<br/>- DB state reconciliation<br/>- Consistency scoring<br/>- Auto weight adjustment"]
    end

    User -->|"HTTP Requests"| UI
    UI -->|"Deploy & Manage"| GW

    UI -->|"Generate Traffic"| GW
    GW -->|"100% Original Request"| Legacy
    GW -->|"Shadow Request (async)<br/>Weight-based routing"| Modern

    Legacy -->|"Read/Write<br/>(is_shadow=false)"| Database
    Modern -->|"Read/Write<br/>(is_shadow=true)"| Database

    GW -->|"Publish shadow-requests"| Kafka
    Modern -->|"Publish db-state-updates"| Kafka
    Legacy -->|"Publish db-state-updates"| Kafka

    Kafka -->|"Consume Events"| Arbiter
    Arbiter -->|"Query & Compare States"| Database
    Arbiter -->|"Store Metrics<br/>(weights, scores)"| Redis
    Arbiter -->|"Send Weight Updates<br/>(POST /admin/set-weight)"| GW

    UI -->|"Poll Status<br/>(GET /status)"| Arbiter
    UI -->|"View Metrics"| Redis

    Kafka -.->|"Depends on"| Zookeeper

    classDef infrastructure fill:#e1f5ff,stroke:#01579b,stroke-width:2px
    classDef services fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef decision fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef gateway fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px
    classDef external fill:#fff9c4,stroke:#f57f17,stroke-width:2px

    class Zookeeper,Kafka,Redis,Database infrastructure
    class Legacy,Modern services
    class Arbiter decision
    class GW gateway
    class User,UI external`

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#f1f5f9' }}>
        Phoenix Engine - System Architecture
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
          Complete System Overview
        </h3>
        {viewMode === 'interactive' ? (
          <SystemArchitectureFlow />
        ) : (
          <MermaidDiagram code={architectureDiagram} />
        )}
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px',
        marginTop: '30px'
      }}>
        <div style={{
          padding: '24px',
          background: 'var(--card)',
          borderRadius: '12px',
          border: '1px solid var(--border)'
        }}>
          <h3 style={{ color: '#f57f17', marginBottom: '16px' }}>🌐 External Layer</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
            <p><strong style={{ color: 'var(--text)' }}>👤 User/Client:</strong><br/>
            End users making API requests</p>
            <p style={{ marginTop: '12px' }}><strong style={{ color: 'var(--text)' }}>🖥️ agents-orchestrator UI:</strong><br/>
            Next.js dashboard on port 3000<br/>
            - Deploy & manage services<br/>
            - Generate test traffic<br/>
            - Monitor migration progress<br/>
            - View real-time metrics</p>
          </div>
        </div>

        <div style={{
          padding: '24px',
          background: 'var(--card)',
          borderRadius: '12px',
          border: '1px solid var(--border)'
        }}>
          <h3 style={{ color: '#1b5e20', marginBottom: '16px' }}>🚪 Gateway Layer</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
            <p><strong style={{ color: 'var(--text)' }}>🔀 Phoenix Gateway (Go):</strong><br/>
            Port 8082 - Traffic orchestrator</p>
            <p style={{ marginTop: '12px', fontFamily: 'monospace', fontSize: '13px' }}>
              <strong>Routes:</strong><br/>
              • POST /php/transfer<br/>
              • POST /python/transfer<br/>
              • POST /admin/set-weight<br/>
              • GET /admin/status
            </p>
            <p style={{ marginTop: '12px' }}>
              <strong style={{ color: 'var(--text)' }}>Functions:</strong><br/>
              - Weight-based traffic routing<br/>
              - Shadow request duplication<br/>
              - Kafka message publishing
            </p>
          </div>
        </div>

        <div style={{
          padding: '24px',
          background: 'var(--card)',
          borderRadius: '12px',
          border: '1px solid var(--border)'
        }}>
          <h3 style={{ color: '#e65100', marginBottom: '16px' }}>🔧 Service Layer</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
            <p><strong style={{ color: '#dc2626' }}>📦 Legacy PHP (Port 8081):</strong><br/>
            Original monolith with known bugs:<br/>
            - Floating point rounding errors<br/>
            - Business logic issues</p>
            <p style={{ marginTop: '12px' }}><strong style={{ color: '#10b981' }}>✨ Modern Go (Port 8080):</strong><br/>
            New microservice with fixes:<br/>
            - High-precision math<br/>
            - Corrected logic<br/>
            - Kafka-enabled<br/>
            - PostgreSQL integration</p>
          </div>
        </div>

        <div style={{
          padding: '24px',
          background: 'var(--card)',
          borderRadius: '12px',
          border: '1px solid var(--border)'
        }}>
          <h3 style={{ color: '#01579b', marginBottom: '16px' }}>⚙️ Infrastructure Services</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
            <p><strong style={{ color: 'var(--text)' }}>📋 Zookeeper (2181):</strong><br/>
            Kafka coordination service</p>
            <p style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>📨 Kafka (9092):</strong><br/>
            Message queue with topics:<br/>
            - shadow-requests<br/>
            - db-state-updates</p>
            <p style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>💾 Redis (6379):</strong><br/>
            Stores: weights, scores, state</p>
            <p style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>🗄️ PostgreSQL (5432):</strong><br/>
            Database: phoenix_db</p>
          </div>
        </div>

        <div style={{
          padding: '24px',
          background: 'var(--card)',
          borderRadius: '12px',
          border: '1px solid var(--border)'
        }}>
          <h3 style={{ color: '#4a148c', marginBottom: '16px' }}>🧠 Decision Engine</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
            <p><strong style={{ color: 'var(--text)' }}>⚖️ Arbiter Service (Python):</strong><br/>
            Port 5000 - Flask-based</p>
            <p style={{ marginTop: '12px', fontFamily: 'monospace', fontSize: '13px' }}>
              <strong>Endpoints:</strong><br/>
              • GET /status<br/>
              • POST /reset<br/>
              • GET /health
            </p>
            <p style={{ marginTop: '12px' }}>
              <strong style={{ color: 'var(--text)' }}>Core Functions:</strong><br/>
              - Kafka event consumer<br/>
              - DB state reconciliation<br/>
              - Consistency scoring<br/>
              - Automatic weight adjustment<br/>
              - Rollback decision making
            </p>
          </div>
        </div>

        <div style={{
          padding: '24px',
          background: 'var(--card)',
          borderRadius: '12px',
          border: '1px solid var(--border)'
        }}>
          <h3 style={{ color: 'var(--accent)', marginBottom: '16px' }}>📊 Data Flow Summary</h3>
          <div style={{ color: 'var(--muted)', lineHeight: '1.8', fontSize: '14px' }}>
            <ol style={{ marginLeft: '20px' }}>
              <li>User sends request via UI to Gateway</li>
              <li>Gateway routes 100% to Legacy, weight% to Modern</li>
              <li>Both services write to Database (flagged)</li>
              <li>Services publish DB state updates to Kafka</li>
              <li>Gateway publishes shadow-requests to Kafka</li>
              <li>Arbiter consumes Kafka messages</li>
              <li>Arbiter compares DB states & calculates score</li>
              <li>Arbiter stores metrics in Redis</li>
              <li>Arbiter updates Gateway weight (auto-promotion)</li>
              <li>UI polls Arbiter & Redis for dashboard updates</li>
            </ol>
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
        <h3 style={{ color: 'var(--accent)', marginBottom: '16px' }}>🎯 Architecture Highlights</h3>
        <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
          <ul style={{ marginLeft: '20px' }}>
            <li><strong style={{ color: 'var(--text)' }}>Event-Driven:</strong> Kafka enables async processing without blocking user requests</li>
            <li style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>Database Isolation:</strong> Shadow writes (is_shadow=true) don't affect production data</li>
            <li style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>Real-time Monitoring:</strong> Redis provides instant metrics for dashboard</li>
            <li style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>Autonomous Control:</strong> Arbiter makes migration decisions without human intervention</li>
            <li style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>Zero Client Impact:</strong> Shadow traffic is async, no latency added to responses</li>
            <li style={{ marginTop: '8px' }}><strong style={{ color: 'var(--text)' }}>Polyglot Services:</strong> PHP legacy, Go modern, Python arbiter, Next.js UI</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
