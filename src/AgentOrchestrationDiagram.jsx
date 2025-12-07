import React, { useState } from 'react'
import MermaidDiagram from './MermaidDiagram'
import PhoenixFlowDiagram from './PhoenixFlowDiagram'

export default function AgentOrchestrationDiagram() {
  const [activeDiagram, setActiveDiagram] = useState('interactive-flow')

  const diagrams = {
    'interactive-flow': {
      title: 'Interactive Agent Flow',
      type: 'interactive'
    },
    'high-level': {
      title: 'High-Level Orchestration Flow',
      mermaid: `graph TB
    User[User Upload<br/>PHP Monolith Files] --> Aggregator[Aggregator Agent<br/>GPT-4o<br/>Orchestrator]

    Aggregator --> Architecture[Architecture Agent<br/>Claude 3.5 Haiku<br/>Fast Scanner]
    Architecture --> |Architecture Result| Aggregator

    Aggregator --> EndpointAnalysis[Endpoint Analysis Agent<br/>Claude 3.5 Sonnet<br/>Deep Analysis]
    EndpointAnalysis --> |Endpoint Details| Aggregator

    Aggregator --> Generator[Microservice Generator<br/>Claude 3.5 Sonnet<br/>Code Generation]
    Generator --> |Generated Code| Aggregator

    Aggregator --> CodeRepair[Code Repair Agent<br/>Claude 3.5 Sonnet<br/>Fix Compilation]
    CodeRepair --> |Fixed Code| Aggregator

    Aggregator --> Verifier[Verifier Agent<br/>Claude 3.5 Haiku<br/>Quality Check]
    Verifier --> |Verification Report| Aggregator

    Aggregator --> Package[Package ZIP<br/>Download Ready]
    Package --> UserDownload[User Downloads<br/>Complete Microservice]

    style Aggregator fill:#ff6b6b
    style Architecture fill:#4ecdc4
    style EndpointAnalysis fill:#45b7d1
    style Generator fill:#f9ca24
    style CodeRepair fill:#f39c12
    style Verifier fill:#6ab04c
    style User fill:#e8e8e8
    style UserDownload fill:#e8e8e8`
    },
    'detailed-io': {
      title: 'Detailed Agent Inputs & Outputs',
      mermaid: `graph LR
    subgraph "1. Architecture Agent"
        A1["Input:<br/>monolithCode: string<br/>fileStructure: Files"]
        A1 --> A2["Process:<br/>Claude 3.5 Haiku<br/>Temp: 0.1<br/>10-20 seconds"]
        A2 --> A3["Output:<br/>projectName<br/>description<br/>structure<br/>endpoints<br/>technologies<br/>databaseDetected<br/>recommendations"]
    end

    subgraph "2. Endpoint Analysis Agent"
        B1["Input:<br/>endpoint: Endpoint<br/>fileContent: string<br/>relatedFiles: Files"]
        B1 --> B2["Process:<br/>Claude Haiku 4.5<br/>Temp: 0.1<br/>15-30 seconds"]
        B2 --> B3["Output:<br/>endpointPath<br/>method<br/>inputParameters<br/>businessLogic<br/>databaseOperations<br/>dependencies<br/>outputFormat<br/>securityConsiderations"]
    end

    subgraph "3. Microservice Generator"
        C1["Input:<br/>endpointAnalysis<br/>language: go/python/node-ts<br/>serviceName: string"]
        C1 --> C2["Process:<br/>Claude 3.5 Haiku<br/>Temp: 0.1<br/>30-60 seconds"]
        C2 --> C3["Output:<br/>serviceName<br/>language<br/>port<br/>files<br/>dockerfile<br/>dependencies<br/>environmentVariables<br/>buildInstructions<br/>apiDocumentation"]
    end

    subgraph "4. Code Repair Agent"
        D1["Input:<br/>microservice: Microservice<br/>language: string"]
        D1 --> D2["Process:<br/>Claude 3.5 Sonnet<br/>Temp: 0.1<br/>10-15 seconds"]
        D2 --> D3["Output:<br/>Repaired Microservice<br/>with fixed imports,<br/>syntax, and structure"]
    end

    subgraph "5. Verifier Agent"
        E1["Input:<br/>microservice: Microservice"]
        E1 --> E2["Process:<br/>Claude 3.5 Haiku<br/>Temp: 0.1<br/>10-15 seconds"]
        E2 --> E3["Output:<br/>passed: boolean<br/>issues<br/>optimizations<br/>securityChecks<br/>score: 0-100<br/>finalRecommendations"]
    end

    A3 --> B1
    B3 --> C1
    C3 --> D1
    D3 --> E1

    style A2 fill:#4ecdc4
    style B2 fill:#45b7d1
    style C2 fill:#f9ca24
    style D2 fill:#f39c12
    style E2 fill:#6ab04c`
    },
    'sequence': {
      title: 'Sequential Workflow Diagram',
      mermaid: `sequenceDiagram
    participant User
    participant API as API Route
    participant Agg as Aggregator Agent (GPT-4o)
    participant Arch as Architecture Agent (Haiku)
    participant EPA as Endpoint Analysis (Sonnet)
    participant Gen as Generator (Haiku)
    participant Repair as Code Repair (Sonnet)
    participant Ver as Verifier (Haiku)
    participant Store as Storage

    User->>API: POST /api/aggregator
    API->>Agg: run(input)

    Note over Agg: Step 1/5: Architecture Analysis
    Agg->>Arch: analyze(monolithCode, fileStructure)
    Arch-->>Arch: Scan files, Detect endpoints, Extract structure
    Arch->>Agg: Architecture Result (projectName, endpoints, technologies)

    Note over Agg: Step 2/5: Endpoint Analysis
    Agg->>EPA: analyze(endpoint, fileContent, relatedFiles)
    EPA-->>EPA: Extract parameters, Map business logic, Find DB operations
    EPA->>Agg: Endpoint Analysis (inputParams, dbOps, dependencies)

    Note over Agg: Step 3/5: Code Generation
    Agg->>Gen: generate(analysis, language, serviceName)
    Gen-->>Gen: Generate handlers, Create models, Build Dockerfile
    Gen->>Agg: Microservice (files, dockerfile, deps)

    Note over Agg: Step 3.5/5: Code Repair
    Agg->>Repair: repair(microservice, language)
    Repair-->>Repair: Fix imports, Resolve syntax, Correct structure
    Repair->>Agg: Fixed Microservice

    Note over Agg: Step 4/5: Verification
    Agg->>Ver: verify(microservice)
    Ver-->>Ver: Check quality, Security audit, Score code
    Ver->>Agg: Verification Report (score, issues, securityChecks)

    Note over Agg: Step 5/5: Packaging
    Agg->>Store: save(migrationId, results)
    Store-->>Agg: downloadUrl

    Agg->>API: MigrationResult
    API->>User: 200 OK - Download ready

    User->>API: GET /api/download/[id]
    API->>Store: get(migrationId)
    Store-->>API: Complete package
    API->>User: microservice.zip`
    },
    'model-selection': {
      title: 'Agent Specialization & Model Selection',
      mermaid: `graph TB
    subgraph "Fast Pattern Recognition Tasks"
        Haiku1[Architecture Agent<br/>Claude 3.5 Haiku<br/>Scan & detect patterns<br/>Cost: ~$0.05]
        Haiku2[Verifier Agent<br/>Claude 3.5 Haiku<br/>Quality checks<br/>Cost: ~$0.10]
        Haiku3[Generator Agent<br/>Claude 3.5 Haiku<br/>Code generation<br/>Cost: ~$2.00]
    end

    subgraph "Deep Reasoning Tasks"
        Sonnet1[Endpoint Analysis<br/>Claude Haiku 4.5<br/>Complex code analysis<br/>Cost: ~$0.50]
        Sonnet2[Code Repair<br/>Claude 3.5 Sonnet<br/>Fix compilation errors<br/>Cost: included]
    end

    subgraph "Orchestration Tasks"
        GPT[Aggregator Agent<br/>GPT-4o<br/>Multi-agent coordination<br/>Cost: ~$2.20]
    end

    Fast[Fast Execution<br/>10-20 seconds] --> Haiku1
    Fast --> Haiku2

    Complex[Complex Analysis<br/>15-30 seconds] --> Sonnet1
    Complex --> Sonnet2

    Creative[Code Generation<br/>30-60 seconds] --> Haiku3

    Orchestrate[Workflow Control<br/>1-2 minutes total] --> GPT

    style Haiku1 fill:#4ecdc4
    style Haiku2 fill:#4ecdc4
    style Haiku3 fill:#4ecdc4
    style Sonnet1 fill:#45b7d1
    style Sonnet2 fill:#45b7d1
    style GPT fill:#ff6b6b`
    },
    'data-flow': {
      title: 'Data Flow Through Agents',
      mermaid: `flowchart TD
    Start["User Uploads PHP Files"] --> Upload["Upload Store<br/>uploadId to files"]

    Upload --> A["Architecture Agent"]
    A --> AOut{"Architecture<br/>endpoints: 10 found"}

    AOut --> UserSelect["User Selects<br/>Endpoint: POST /users"]

    UserSelect --> B["Endpoint Analysis Agent"]
    B --> BOut{"Endpoint Analysis<br/>params: 5<br/>db_ops: 3"}

    BOut --> C["Microservice Generator"]
    C --> COut{"Generated Code<br/>files: 8<br/>language: Go"}

    COut --> D["Code Repair Agent"]
    D --> DOut{"Fixed Code<br/>imports corrected<br/>syntax fixed"}

    DOut --> E["Verifier Agent"]
    E --> EOut{"Verification<br/>score: 85/100<br/>issues: 2 warnings"}

    EOut --> Package["Package All Results"]
    Package --> Download["Download Store<br/>migrationId to ZIP"]

    Download --> UserDownload["User Downloads<br/>microservice.zip"]

    style Start fill:#e8e8e8
    style AOut fill:#c8f7dc
    style BOut fill:#c8f7dc
    style COut fill:#c8f7dc
    style DOut fill:#c8f7dc
    style EOut fill:#c8f7dc
    style UserDownload fill:#e8e8e8`
    },
    'error-handling': {
      title: 'Error Handling & Retry Logic',
      mermaid: `graph TB
    Start[Agent Function Call] --> Try{Try Attempt}

    Try --> |Success| Return[Return Result]
    Try --> |Error| Check{Retry Count<br/>< 3?}

    Check --> |Yes| Wait[Wait 1 second]
    Wait --> Retry[Increment Counter]
    Retry --> Try

    Check --> |No| Fail[Throw Error<br/>Migration Failed]

    Fail --> Aggregator[Aggregator Catches Error]
    Aggregator --> Response[Return Error Response<br/>with details]

    Return --> Validate{Zod Schema<br/>Validation}
    Validate --> |Valid| Success[Success Response]
    Validate --> |Invalid| Fail

    style Return fill:#6ab04c
    style Success fill:#6ab04c
    style Fail fill:#ff6b6b
    style Response fill:#ff6b6b`
    },
    'temperature': {
      title: 'Agent Temperature Settings',
      mermaid: `graph LR
    subgraph "Low Temperature 0.1"
        T1[Endpoint Analysis<br/>Precise extraction]
        T2[Code Repair<br/>Exact fixes]
        T3[Verifier<br/>Consistent scoring]
        T4[Architecture<br/>Reliable detection]
        T5[Generator<br/>Strict structure]
    end

    Low[Deterministic<br/>Consistent<br/>Predictable] --> T1
    Low --> T2
    Low --> T3
    Low --> T4
    Low --> T5

    style T1 fill:#95e1d3
    style T2 fill:#95e1d3
    style T3 fill:#95e1d3
    style T4 fill:#95e1d3
    style T5 fill:#95e1d3`
    },
    'timeline': {
      title: 'Complete Migration Timeline',
      mermaid: `gantt
    title Agent Execution Timeline (Total: 1-2 minutes)
    dateFormat ss
    axisFormat %S sec

    section Upload
    File Upload           :00, 5s

    section Architecture
    Architecture Analysis :05, 15s

    section Analysis
    Endpoint Analysis     :20, 25s

    section Generation
    Code Generation       :45, 45s

    section Repair
    Code Repair          :90, 12s

    section Verification
    Code Verification    :102, 12s

    section Package
    Package & Download   :114, 6s`
    },
    'communication': {
      title: 'Agent Communication Protocol',
      mermaid: `stateDiagram-v2
    [*] --> Idle

    Idle --> Running: API Call
    Running --> ArchitectureAgent: Step 1
    ArchitectureAgent --> EndpointAnalysisAgent: Architecture Result
    EndpointAnalysisAgent --> GeneratorAgent: Analysis Result
    GeneratorAgent --> RepairAgent: Generated Code
    RepairAgent --> VerifierAgent: Fixed Code
    VerifierAgent --> Packaging: Verification Report
    Packaging --> Complete: ZIP Created
    Complete --> [*]: Download URL Returned

    Running --> Failed: Error Caught
    Failed --> [*]: Error Response`
    }
  }

  const diagramButtons = [
    { key: 'interactive-flow', label: '🎯 Interactive Flow' },
    { key: 'high-level', label: 'High-Level Flow' },
    { key: 'detailed-io', label: 'Agent I/O Details' },
    { key: 'sequence', label: 'Sequence Diagram' },
    { key: 'model-selection', label: 'Model Selection' },
    { key: 'data-flow', label: 'Data Flow' },
    { key: 'error-handling', label: 'Error Handling' },
    { key: 'temperature', label: 'Temperature Settings' },
    { key: 'timeline', label: 'Timeline' },
    { key: 'communication', label: 'Communication Protocol' }
  ]

  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#f1f5f9' }}>
        Phoenix Engine - Agent Orchestration System
      </h2>

      <div style={{
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginBottom: '30px'
      }}>
        {diagramButtons.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveDiagram(key)}
            className={activeDiagram === key ? 'tab-btn active' : 'tab-btn'}
            style={{
              fontSize: '0.9rem',
              padding: '10px 18px'
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{
        background: 'var(--card)',
        borderRadius: '16px',
        padding: '24px',
        border: '1px solid var(--border)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
      }}>
        <h3 style={{
          textAlign: 'center',
          marginBottom: '24px',
          color: 'var(--accent)',
          fontSize: '1.4rem'
        }}>
          {diagrams[activeDiagram].title}
        </h3>
        {diagrams[activeDiagram].type === 'interactive' ? (
          <PhoenixFlowDiagram />
        ) : (
          <MermaidDiagram code={diagrams[activeDiagram].mermaid} />
        )}
      </div>

      <div style={{
        marginTop: '40px',
        padding: '24px',
        background: 'var(--card)',
        borderRadius: '12px',
        border: '1px solid var(--border)'
      }}>
        <h3 style={{ color: 'var(--accent)', marginBottom: '16px' }}>Agent Summary</h3>
        <div style={{ color: 'var(--muted)', lineHeight: '1.8' }}>
          <p><strong style={{ color: 'var(--text)' }}>Agent Roles:</strong></p>
          <ul style={{ marginLeft: '20px' }}>
            <li><strong>Architecture Agent</strong> - Fast scanner (Haiku, 10-20s)</li>
            <li><strong>Endpoint Analysis Agent</strong> - Deep analyzer (Sonnet, 15-30s)</li>
            <li><strong>Microservice Generator</strong> - Code creator (Haiku, 30-60s)</li>
            <li><strong>Code Repair Agent</strong> - Error fixer (Sonnet, 10-15s)</li>
            <li><strong>Verifier Agent</strong> - Quality checker (Haiku, 10-15s)</li>
            <li><strong>Aggregator Agent</strong> - Orchestrator (GPT-4o, coordinates all)</li>
          </ul>
          <p style={{ marginTop: '16px' }}>
            <strong style={{ color: 'var(--text)' }}>Total Time:</strong> 1-2 minutes per endpoint migration<br />
            <strong style={{ color: 'var(--text)' }}>Total Cost:</strong> ~$4.85 per migration<br />
            <strong style={{ color: 'var(--text)' }}>Success Rate:</strong> High (with 3 retry attempts per agent)
          </p>
        </div>
      </div>
    </div>
  )
}
