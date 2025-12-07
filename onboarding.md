```mermaid
graph TB
    subgraph "📍 INPUT LAYER - Onboarding"
        ON_I1[User Location<br/>lat, lng]
        ON_I2[User Preferences<br/>industry, budget]
    end
    
    subgraph "🔍 DATA COLLECTION LAYER"
        ON_D1[Census Service<br/>analyze_area]
        ON_D2[Detailed Analysis Service<br/>analyze_area_detailed]
        ON_D3[Business Survival Service<br/>get_survival_rates]
    end
    
    subgraph "🤖 RECOMMENDATION AGENTS"
        ON_A1[Demographics Agent<br/>population, income analysis]
        ON_A2[Industry Agent<br/>industry fit scoring]
        ON_A3[Lifestyle Agent<br/>customer lifestyle matching]
        ON_A4[Aggregator Agent<br/>combine & rank recommendations]
    end
    
    subgraph "📤 OUTPUT LAYER - Onboarding"
        ON_O1[Top 3 Business<br/>Recommendations]
        ON_O2[Market Analysis<br/>per recommendation]
        ON_O3[Success Probability<br/>per recommendation]
    end
    
    ON_I1 --> ON_D1
    ON_I1 --> ON_D2
    ON_I2 --> ON_D3
    
    ON_D1 --> ON_A1
    ON_D2 --> ON_A1
    ON_D1 --> ON_A2
    ON_D3 --> ON_A2
    ON_D1 --> ON_A3
    ON_D2 --> ON_A3
    
    ON_A1 --> ON_A4
    ON_A2 --> ON_A4
    ON_A3 --> ON_A4
    
    ON_A4 --> ON_O1
    ON_A4 --> ON_O2
    ON_A4 --> ON_O3
    
    style ON_I1 fill:#1e3a8a
    style ON_I2 fill:#1e3a8a
    style ON_A4 fill:#7c2d12
    style ON_O1 fill:#166534