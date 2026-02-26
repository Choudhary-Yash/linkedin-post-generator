# ✦ LinkedIn Post Generator | PM Content Agent

An AI-powered dashboard designed for Product Managers to generate high-quality, structured LinkedIn content. Built with a focus on **scalability**, **personalization**, and **modern system design**.

![Dashboard Screenshot](assets/demo.png)

## 🚀 Overview

This generator isn't just a simple API wrapper. It is architected as a production-grade system capable of handling high traffic (100K+ DAU) through asynchronous processing, distributed caching, and a robust feedback loop.

### Key Features
- **Persona-Driven Generation**: Tailored tones (Tactical, Reflective, Storytelling) and audience depths (Junior, Senior, Founder).
- **Style Learning (RAG-lite)**: Users can "Like" posts to inject their preferred writing style into future generations.
- **Async Processing**: Uses a job queue to handle heavy AI generation without blocking the event loop.
- **Smart Caching**: Topic-based caching to reduce API costs and latency.
- **Rate Limiting**: Protects downstream LLM providers from spikes.

---

## 🏗️ System Architecture

The system follows a classic **Producer-Consumer** pattern with a persistent state layer.

```mermaid
graph TD
    Client["User Browser (Frontend)"]
    API["Express.js API Server"]
    RedisQueue[("Redis (BullMQ Queue)")]
    Worker["Background Worker (Generation)"]
    Groq["LLM Provider (Groq / Llama 3.3)"]
    DB[("SQLite (Prisma ORM)")]
    Cache[("Redis Caching")]

    Client -->|1. Generate Request| API
    API -->|2. Check Cache| Cache
    Cache --.->|Hit| Client
    API -->|3. Enqueue Job| RedisQueue
    RedisQueue -->|4. Pull Job| Worker
    Worker -->|5. Fetch Examples| DB
    Worker -->|6. Call LLM| Groq
    Worker -->|7. Persist Post| DB
    Worker -->|8. Push Result| RedisQueue
    RedisQueue -.->|9. Wait Finished| API
    API -->|10. Response| Client
```

---

## ⚡ Scalability & Performance

Designed to scale horizontally and handle thousands of concurrent users:

1.  **Distributed Job Queue (BullMQ + Redis)**: AI generation is computationally expensive and slow (3-10s). Moving this to background workers ensures the API server remains responsive.
2.  **Rate Limiting**: Implementation of `express-rate-limit` at both global and endpoint levels to prevent abuse and manage LLM quotas.
3.  **Tiered Storage**: 
    - **In-Memory (Redis)**: For fast job state and transient cache.
    - **Persistent (SQLite/Prisma)**: For long-term history and user preferences.
4.  **Decoupled Workers**: Workers can be scaled independently of the API server based on queue depth.

---

## 🛠️ Setup & Installation

### Prerequisites
- **Node.js**: v18+ 
- **Redis**: Required for the job queue and caching.
  - Mac: `brew install redis && brew services start redis`

### 1. Clone & Install
```bash
git clone https://github.com/Choudhary-Yash/Side-Projects.git
cd linkedin_post_Generator
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
PORT=3000
DATABASE_URL="file:./dev.db"
REDIS_HOST="localhost"
REDIS_PORT=6379
GROQ_API_KEY="your_groq_api_key"
```

> [!TIP]
> **Get a Groq API Key**: Visit the [Groq Console](https://console.groq.com/) to generate your free API key for Llama 3.3.

### 3. Initialize Database
```bash
npx prisma generate
npx prisma db push
```

### 4. Start the Application
```bash
# Start the server and background workers
npm start
```

---

## 📖 How to Use

1.  **Input Topic**: Enter a specific PM insight or challenge (e.g., "The trap of feature parity").
2.  **Select Parameters**: Choose a **Tactical** tone for how-tos or **Reflective** for thought leadership.
3.  **Generate**: Click "Generate Post". The system will queue your request and return the result once the AI completes the task.
4.  **Personalize**: Use the **"Like"** button on posts you love. The system stores these and uses them as **few-shot examples** in the prompt for your future generations!
5.  **Iterate**: Use **Regenerate** to get fresh perspectives on the same topic.

---

## 🧠 Initial Learning Examples

The system bootstraps the "Style Learning" process with these 4 high-quality fallback examples. These serve as the baseline for the AI to understand the desired tone, structure, and formatting before it learns from your specific likes.

> **Example 1: AI Features in SaaS**
> *Topic:* Why most AI features in SaaS are just "expensive buttons"
>
> Most AI features in SaaS are just expensive buttons looking for a problem.
>
> We often rush to "add AI" without asking if it actually shortens the user's "time to value." If it is just a chatbot on top of a menu, it is product debt, not a feature.
>
> Example: A CRM added an AI "summarizer" that took 10 seconds to load per lead. Sales reps found it faster to just skim the last 3 emails themselves. The "AI" actually increased their friction.
>
> Takeaway: AI must remove a step, not add a wait time. If your AI doesn't save the user 5 minutes per day, it is likely a distraction.
>
> How are you measuring the utility of your AI features beyond "usage"?
>
> #ProductManagement #AI #SaaS #BuildPublic

> **Example 2: Engineering Mindset for PMs**
> *Topic:* Why PMs should care about latency
>
> Latency is not just a technical metric. It is a product experience killer.
>
> In high-frequency ecommerce, a 100ms delay in "Search" results leads to a measurable drop in conversion rates. If you are building "AI-first" products, your LLM latency is your biggest UX challenge.
>
> Example: A fintech app used a complex chain of prompts for their onboarding bot. The 8-second delay meant 40% of users dropped off before the first message even appeared. They simplified the model and the drop-off fell to 10%.
>
> Takeaway: Speed is a feature. Do not sacrifice 2 seconds of user time for 2% more "intelligence" that they might not even notice.
>
> Are you tracking your LLM latency as a core product KPI?
>
> #ProductManagement #AI #Fintech #Engineering

> **Example 3: AI Feature Cheat Sheet**
> *Topic:* Key steps for building AI features
>
> Product Managers building AI features, here's your cheat sheet.
>
> It covers the key steps you can’t afford to skip when turning AI into real product value:
>
> 🔍 Find a problem worth solving
> 🧱 Structure your data
> 🤖 Pick the right model(s)
> 🛠️ Set up the right infra
> ✍️ Craft and iterate on prompts
> 🎨 Design seamless UX
> 🧪 Build an evaluation system
> 💰 Nail the business case
> ⭕ Build your feedback loop
>
> Whether you're building your first AI-powered feature or scaling an existing one, this guide will help you move fast without cutting corners.
>
> #ProductManagement #AI #SaaS #ProductOps

> **Example 4: AI Workflow Potential**
> *Topic:* Using AI beyond basic copy editing
>
> Are you really using AI to its full potential as a PM? It shouldn’t just be something you dip into to rewrite some copy or brainstorm a user flow. That’s barely scratching the surface, and you know it...
>
> The real value comes when you learn to weave AI into every single part of your workflow. And no, that doesn’t mean replacing your job, it means enhancing it.
>
> Sharpening your decision-making.
> Automate the repetitive stuff.
> Free up your time to focus on what really moves the needle.
>
> But just being aware of AI's capabilities isn’t enough; you need to know:
>
> ✅ How and where to use AI in your product management workflow?
> ✅ How to use prompt engineering to get the best results?
> ✅ What are your tool and type options?
> ✅ What are the limitations and obstacles you need to be aware of?
>
> That’s exactly what we cover in our new (free!) ebook, written specifically for Product Managers navigating this new era.
>
> I've shared a link in the comments to download it.👇
> We're really proud of this one, and I hope it helps. Let me know your thoughts in the comments.
>
> #ProductManagement #AI #Workflows #Productivity

---

## � Real World Generated Examples

Here are actual examples generated by the system, showcasing how different inputs lead to distinct content styles.

### 1. The Reflective Thought Leader
**Input Parameters:**
*   **Topic:** "how is building local agents different from building company wide/ production scale agents"
*   **Tone:** Reflective
*   **Audience:** Mid-Senior PM

**Generated Output:**
> Building local agents vs company-wide agents - a nuanced distinction that can make or break your AI product's scalability.
>
> As PMs, we've all been excited to deploy AI-powered agents that drive real value, only to find that what works beautifully in a local setting falls apart at scale. So, what changes when you move from building local agents to company-wide, production-scale agents?
>
> Here are a few key differences to consider:
> 🔍 Data variability: Local agents often rely on curated datasets, while production-scale agents must handle diverse, noisy, and constantly evolving data
> 🔧 Integration complexity: Local agents typically interact with a limited set of systems, whereas company-wide agents must seamlessly integrate with multiple workflows and APIs
> 📈 Robustness and reliability: Production-scale agents require rigorous testing, monitoring, and feedback loops to ensure they can withstand high volumes and varying usage patterns
>
> Takeaway: Building local agents is often a proof-of-concept exercise, while building company-wide agents demands a profound understanding of your organization's complexities, technical debt, and scalability constraints. By acknowledging these differences, we can design more resilient and effective AI-powered agents that drive real business value.
>
> What's the most significant challenge you've faced when scaling your AI-powered agents from local to company-wide deployments?
>
> #ProductManagement #AI #Scalability #ProductionReady

### 2. The Tactical Problem Solver
**Input Parameters:**
*   **Topic:** "Debugging AI agents"
*   **Tone:** Tactical
*   **Audience:** Mid-Senior PM

**Generated Output:**
> Debugging AI agents isn't just about fixing code, it's about understanding user intent.
>
> When your AI-powered chatbot or recommender system fails, it's often due to mismatched expectations. To fix this, you need to identify the "intent gap" - where your AI model's understanding of user goals diverges from reality.
>
> Example: A fintech app's AI-driven support bot was misinterpreting user queries, leading to irrelevant responses. By analyzing conversation flows and user feedback, the team refined the bot's intent recognition, reducing misinterpretations by 30%.
>
> Takeaway: AI debugging is 20% code and 80% understanding user behavior. Are you using data to close the intent gap in your AI-powered products?
>
> #ProductManagement #AI #Fintech #Debugging

### 3. The Professional Beginner
**Input Parameters:**
*   **Topic:** "Product Management"
*   **Tone:** Professional
*   **Audience:** Junior PM

**Generated Output:**
> As a Product Manager, have you ever wondered how to effectively leverage AI in your ecommerce or fintech product? 🤖
>
> To start, identify areas where AI can enhance user experience, such as personalized recommendations or streamlined payment processing.
> Consider the following key steps:
> 🔍 identify a problem worth solving,
> 🧱 structure your data, and
> 🤖 pick the right model.
>
> For instance, a fintech app used AI to simplify its onboarding process, resulting in a 30% increase in user engagement.
>
> What's your approach to integrating AI into your product roadmap? #ProductManagement #AI #Ecommerce #Fintech

---

## �🛡️ Future Roadmap
- [ ] Integration with LinkedIn API for direct publishing.
- [ ] Multi-user Authentication (Clerk/Auth0).
- [ ] Advanced Vector DB integration for long-term memory of writing styles.

---
Built with ❤️ by [Yash](https://github.com/Choudhary-Yash)
