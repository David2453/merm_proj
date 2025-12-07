# Agent Orchestration Diagram

This document contains Mermaid diagrams explaining how the AI agents work together in the Phoenix Engine migration system.

## High-Level Orchestration Flow

```mermaid
graph TB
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
    style UserDownload fill:#e8e8e8
```

## Detailed Agent Inputs & Outputs

```mermaid
graph LR
    subgraph "1. Architecture Agent"
        A1[Input:<br/>monolithCode: string<br/>fileStructure: File[]]
        A1 --> A2[Process:<br/>Claude 3.5 Haiku<br/>Temp: 0.1<br/>10-20 seconds]
        A2 --> A3[Output:<br/>projectName<br/>description<br/>structure<br/>endpoints[]<br/>technologies[]<br/>databaseDetected<br/>recommendations[]]
    end

    subgraph "2. Endpoint Analysis Agent"
        B1[Input:<br/>endpoint: Endpoint<br/>fileContent: string<br/>relatedFiles: File[]]
        B1 --> B2[Process:<br/>Claude Haiku 4.5<br/>Temp: 0.1<br/>15-30 seconds]
        B2 --> B3[Output:<br/>endpointPath<br/>method<br/>inputParameters[]<br/>businessLogic<br/>databaseOperations[]<br/>dependencies[]<br/>outputFormat<br/>securityConsiderations[]]
    end

    subgraph "3. Microservice Generator"
        C1[Input:<br/>endpointAnalysis<br/>language: go/python/node-ts<br/>serviceName: string]
        C1 --> C2[Process:<br/>Claude 3.5 Haiku<br/>Temp: 0.1<br/>30-60 seconds]
        C2 --> C3[Output:<br/>serviceName<br/>language<br/>port<br/>files[]<br/>dockerfile<br/>dependencies[]<br/>environmentVariables[]<br/>buildInstructions[]<br/>apiDocumentation]
    end

    subgraph "4. Code Repair Agent"
        D1[Input:<br/>microservice: Microservice<br/>language: string]
        D1 --> D2[Process:<br/>Claude 3.5 Sonnet<br/>Temp: 0.1<br/>10-15 seconds]
        D2 --> D3[Output:<br/>Repaired Microservice<br/>with fixed imports,<br/>syntax, and structure]
    end

    subgraph "5. Verifier Agent"
        E1[Input:<br/>microservice: Microservice]
        E1 --> E2[Process:<br/>Claude 3.5 Haiku<br/>Temp: 0.1<br/>10-15 seconds]
        E2 --> E3[Output:<br/>passed: boolean<br/>issues[]<br/>optimizations[]<br/>securityChecks[]<br/>score: 0-100<br/>finalRecommendations[]]
    end

    A3 --> B1
    B3 --> C1
    C3 --> D1
    D3 --> E1

    style A2 fill:#4ecdc4
    style B2 fill:#45b7d1
    style C2 fill:#f9ca24
    style D2 fill:#f39c12
    style E2 fill:#6ab04c
```

## Sequential Workflow Diagram

```mermaid
sequenceDiagram
    participant User
    participant API as API Route
    participant Agg as Aggregator Agent<br/>(GPT-4o)
    participant Arch as Architecture Agent<br/>(Haiku)
    participant EPA as Endpoint Analysis<br/>(Sonnet)
    participant Gen as Generator<br/>(Haiku)
    participant Repair as Code Repair<br/>(Sonnet)
    participant Ver as Verifier<br/>(Haiku)
    participant Store as Storage

    User->>API: POST /api/aggregator<br/>{uploadId, endpointId, language}
    API->>Agg: run(input)

    Note over Agg: Step 1/5: Architecture Analysis
    Agg->>Arch: analyze(monolithCode, fileStructure)
    Arch-->>Arch: Scan files<br/>Detect endpoints<br/>Extract structure
    Arch->>Agg: Architecture Result<br/>(projectName, endpoints[], technologies[])

    Note over Agg: Step 2/5: Endpoint Analysis
    Agg->>EPA: analyze(endpoint, fileContent, relatedFiles)
    EPA-->>EPA: Extract parameters<br/>Map business logic<br/>Find DB operations
    EPA->>Agg: Endpoint Analysis<br/>(inputParams[], dbOps[], dependencies[])

    Note over Agg: Step 3/5: Code Generation
    Agg->>Gen: generate(analysis, language, serviceName)
    Gen-->>Gen: Generate handlers<br/>Create models<br/>Build Dockerfile
    Gen->>Agg: Microservice<br/>(files[], dockerfile, deps[])

    Note over Agg: Step 3.5/5: Code Repair
    Agg->>Repair: repair(microservice, language)
    Repair-->>Repair: Fix imports<br/>Resolve syntax<br/>Correct structure
    Repair->>Agg: Fixed Microservice

    Note over Agg: Step 4/5: Verification
    Agg->>Ver: verify(microservice)
    Ver-->>Ver: Check quality<br/>Security audit<br/>Score code
    Ver->>Agg: Verification Report<br/>(score, issues[], securityChecks[])

    Note over Agg: Step 5/5: Packaging
    Agg->>Store: save(migrationId, results)
    Store-->>Agg: downloadUrl

    Agg->>API: MigrationResult<br/>{success, downloadUrl, metadata}
    API->>User: 200 OK<br/>Download ready

    User->>API: GET /api/download/[id]
    API->>Store: get(migrationId)
    Store-->>API: Complete package
    API->>User: microservice.zip
```

## Agent Specialization & Model Selection

```mermaid
graph TB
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
    style GPT fill:#ff6b6b
```

## Data Flow Through Agents

```mermaid
flowchart TD
    Start[User Uploads PHP Files] --> Upload[Upload Store<br/>uploadId → files[]]

    Upload --> A[Architecture Agent]
    A --> AOut{Architecture<br/>endpoints: 10 found}

    AOut --> UserSelect[User Selects<br/>Endpoint: POST /users]

    UserSelect --> B[Endpoint Analysis Agent]
    B --> BOut{Endpoint Analysis<br/>params: 5<br/>db_ops: 3}

    BOut --> C[Microservice Generator]
    C --> COut{Generated Code<br/>files: 8<br/>language: Go}

    COut --> D[Code Repair Agent]
    D --> DOut{Fixed Code<br/>imports corrected<br/>syntax fixed}

    DOut --> E[Verifier Agent]
    E --> EOut{Verification<br/>score: 85/100<br/>issues: 2 warnings}

    EOut --> Package[Package All Results]
    Package --> Download[Download Store<br/>migrationId → ZIP]

    Download --> UserDownload[User Downloads<br/>microservice.zip]

    style Start fill:#e8e8e8
    style AOut fill:#c8f7dc
    style BOut fill:#c8f7dc
    style COut fill:#c8f7dc
    style DOut fill:#c8f7dc
    style EOut fill:#c8f7dc
    style UserDownload fill:#e8e8e8
```

## Error Handling & Retry Logic

```mermaid
graph TB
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
    style Response fill:#ff6b6b
```

## Agent Temperature Settings

```mermaid
graph LR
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
    style T5 fill:#95e1d3
```

## Complete Migration Timeline

```mermaid
gantt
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
    Package & Download   :114, 6s
```

## Agent Communication Protocol

```mermaid
stateDiagram-v2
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
    Failed --> [*]: Error Response
```

## Summary

**Agent Roles:**
1. **Architecture Agent** - Fast scanner (Haiku, 10-20s)
2. **Endpoint Analysis Agent** - Deep analyzer (Sonnet, 15-30s)
3. **Microservice Generator** - Code creator (Haiku, 30-60s)
4. **Code Repair Agent** - Error fixer (Sonnet, 10-15s)
5. **Verifier Agent** - Quality checker (Haiku, 10-15s)
6. **Aggregator Agent** - Orchestrator (GPT-4o, coordinates all)

**Total Time:** 1-2 minutes per endpoint migration
**Total Cost:** ~$4.85 per migration
**Success Rate:** High (with 3 retry attempts per agent)
