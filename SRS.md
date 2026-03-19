# Software Requirements Specification (SRS)

## 1. Introduction

### 1.1 Purpose

This document defines the functional and non-functional requirements for an AI-powered Documentation Intelligence Platform that detects documentation drift during and after release cycles and assists teams in maintaining high-quality non-reference documentation.

### 1.2 Scope

The system will:

* Detect documentation impact during PR review and merge
* Monitor post-release signals (PR merges, releases, issues, support tickets, chat conversations, emails)
* Generate evidence-backed draft documentation updates with hallucination safeguards
* Provide prioritization and management dashboard
* Integrate with GitHub, Zendesk, Discord, Slack, and Gmail
* Support multiple projects/workspaces per organization
* Accept user-supplied agent instructions for controlling AI output quality
* Focus on non-reference documentation

The system will not replace existing reference documentation generators (e.g., OpenAPI auto-generation tools).

---

# 2. Definitions

* PR: Pull Request
* API: Application Programming Interface
* SLA: Service Level Agreement
* CI: Continuous Integration
* RBAC: Role Based Access Control
* KPI: Key Performance Indicator

---

# 3. Overall Description

## 3.1 Product Vision

Provide documentation intelligence before and after release by detecting documentation impact from code and support signals, generating drafts, and enabling collaborative review workflows.

## 3.2 Behavioral Design Principles (The Hooked Model)

The platform aims to build a habit-forming experience for documentation maintenance by strictly following the four components stated in *Hooked: How to Build Habit-Forming Products* by Nir Eyal:
1.  **Internal Triggers**
2.  **Action**
3.  **Variable Reward**
4.  **Investment**

## 3.3 Project / Workspace Model

The platform shall organize resources into **Projects** (also called Workspaces). A Project is the primary scoping entity for repositories, integrations, team members, agent instructions, and suggestions.

* An **Organization** (account/billing level) may contain one or more Projects.
* Each Project has its own repositories, mappings, integrations, instructions, and suggestions.
* A repository may belong to multiple Projects (e.g., a shared docs repo used by two product teams).
* For MVP, each Organization shall have one implicit Project created automatically. Multi-project UI is deferred to post-MVP.

Use cases:
* Multi-company founders managing separate products under one account.
* Separating internal documentation from public documentation with different teams and instructions.
* Agencies or consultancies managing documentation for multiple clients.

---

# 4. Target Documentation Scope (Non-Reference Focus)

The system shall focus on the following documentation types:

1. Conceptual documentation

   * Architecture overviews
   * Feature explanations
   * System behavior descriptions

2. Task-based guides

   * How-to guides
   * Setup guides
   * Integration walkthroughs

3. Tutorials

   * Step-by-step onboarding flows
   * Example-driven learning paths

4. Troubleshooting documentation

   * Error resolution pages
   * Common failure explanations
   * Known issues documentation

5. Migration guides

   * Version upgrade instructions
   * Deprecation explanations

6. FAQ pages

The system shall not generate full API reference documentation automatically.

---

# 5. System Overview

The system consists of:

1. GitHub App
2. Zendesk Connector
3. Discord Connector
4. Slack Connector
5. Gmail Connector
6. Event Processing Engine
7. AI Suggestion Engine (with hallucination safeguards)
8. Impacted Doc Page Identification Engine
9. Agent Instruction System (in-repo + UI)
10. Dashboard Application
    * Suggestion Management
    * Integrations Management
    * Team & Role Management
    * Repository Configuration
    * Agent Instructions Editor
11. Onboarding Flow
12. Public Landing Page
13. Notification System
14. Project / Workspace Management

---

# 6. Functional Requirements

# 6.1 GitHub Integration Requirements

Integration Type:
GitHub App

The system shall subscribe to the following webhook events:

* pull_request
* push
* releasechurn
* issues

## 6.1.1 During Release Monitoring

The system shall trigger when:

1. A pull request is opened
2. A pull request is updated (synchronize event)
3. A pull request is labeled
4. A pull request is merged

The system shall analyze:

* Files changed
* Diff patches
* PR description
* Labels
* Commit messages

The system shall detect:

* Public API signature changes
* Parameter additions or removals
* Renamed fields
* Enum value changes
* Endpoint changes
* HTTP method changes
* Breaking change keywords

If detected, the system shall:

* Assign severity (Critical, High, Medium, Low)
* Identify potentially impacted documentation pages
* Generate a draft documentation suggestion
* Post a PR comment with summary and link to draft
* Optionally create a draft docs PR

## 6.1.2 After Release Monitoring

The system shall trigger when:

1. A PR is merged
2. A release is published
3. A version tag is created
4. A direct push to main branch occurs

If release version increases major version number:

* Generate migration guide draft suggestion
* Assign Critical severity

---

# 6.2 GitHub Issues Monitoring

The system shall monitor:

* New issues
* Issue labels
* Issue comments

The system shall cluster issues by semantic similarity.

If cluster threshold exceeds configurable value:

* Generate FAQ or troubleshooting draft suggestion
* Assign severity based on frequency

---

# 6.3 Zendesk Integration Requirements

Integration Type:
OAuth connection to Zendesk instance

The system shall:

* Fetch tickets
* Extract error messages
* Cluster similar tickets
* Track frequency over time

Trigger conditions:

* Cluster threshold exceeded within time window
* Enterprise-tagged ticket created

The system shall:

* Generate troubleshooting documentation draft
* Estimate potential ticket reduction
* Notify support lead and writer

---

# 6.4 Discord Integration Requirements

Integration Type:
Discord Bot (Webhooks or Bot Token)

The system shall:

* Monitor configured help/support channels.
* Track thread activity.
* Detect common questions or resolved issues.
* Cluster discussions into documentation signals.

Trigger conditions:

* Discussion density threshold exceeded.
* "Doc-worthy" emoji reaction (configurable) on a solution.

---

# 6.5 Slack Integration Requirements

Integration Type:
Slack App (Bolt framework or Webhooks)

The system shall:

* Monitor public and private channels (where invited).
* Parse threaded conversations.
* Identify patterns in user complaints or "how-to" queries.
* Support `/docs` command to manually flag a thread for documentation.

---

# 6.6 Gmail Integration Requirements

Integration Type:
Google OAuth / Gmail API

The system shall:

* Monitor specific labels (e.g., "Support", "Feedback").
* Extract body content while handling noise (signatures, disclaimers).
* Cluster similar email subjects and content.

---

# 6.7 AI Suggestion Engine Requirements

The AI engine shall:

* Generate documentation starter drafts
* Summarize PR changes
* Identify impacted documentation pages (see Section 6.12)
* Suggest troubleshooting content
* Suggest migration guide structure
* Follow user-supplied agent instructions (see Section 6.11)

The system shall:

* Attach evidence excerpts (source code, diff, ticket content)
* Display per-claim confidence scores
* Require human approval before publishing
* Apply hallucination safeguards (see Section 6.13)

---

# 6.8 Dashboard Requirements

## 6.8.1 Dashboard Home

The dashboard shall display:

* Prioritized suggestion feed
* Severity filter
* Source filter (PR, Release, Issue, Zendesk)
* Impact score
* Suggested action buttons

Each suggestion card shall include:

* Title
* Source link (PR or Issue)
* Severity level
* Impact summary
* Evidence preview
* Confidence score
* Action buttons:

  * Create draft
  * Assign
  * Snooze
  * Reject

---

## 6.8.2 Suggestion Detail Page

The system shall show:

* Full diff evidence
* Ticket excerpts
* Related issues
* Suggested draft content
* Impact metrics
* Discussion thread

---

## 6.8.3 Draft Editor

The editor shall:

* Support Markdown or MDX
* Allow inline AI refinement
* Allow manual editing
* Allow draft PR creation
* Track version history

## 6.8.4 Analytics Dashboard

The analytics page shall display:

* PRs touching public API
* Suggestions created
* Suggestions accepted
* Time to documentation update
* Ticket reduction percentage
* Estimated cost savings

---

## 6.8.5 Integrations Management Page

The system shall provide a page to:

* List all supported integrations (Zendesk, Discord, Slack, Gmail).
* Connect/Disconnect accounts via OAuth or Bot Tokens.
* Display sync status and last fetch time.
* Configure granular filters (Channel IDs, Gmail labels, Zendesk tags).

---

## 6.8.6 Team & Roles Page

The system shall implement Role-Based Access Control (RBAC):

* **Admin**: Full access to all settings, integrations, and user management.
* **Editor**: Can approve/reject suggestions and modify draft content.
* **Viewer**: Read-only access to dashboard and analytics.

Permissions shall be defined for:

* Approving suggestions.
* Modifying monitoring rules.
* Managing external integrations.

---

## 6.8.7 Repository Configuration Page

The system shall allow per-repository settings:

* **Repository Mapping**: Each monitored code repository must be linked to a documentation target (same repo or a separate docs repo). Multiple code repos may map to the same docs repo.
* **Public API Folders**: Define paths to watch for doc-impacting code changes.
* **Excluded Folders**: Ignore changes in tests, assets, or internal utilities.
* **Documentation Repo Path**: Destination for created pull requests.
* **Documentation Path Within Repo**: Subfolder within the docs target where documentation files reside (e.g., `/docs`, `/content`).
* **Enforcement Policy**: Toggle "Required Doc Presence" before merge (defaults to "Suggest" mode).
* **Sensitivity Level**: Adjustable threshold for noise reduction (clustering sensitivity).

The system shall support the following repository structure patterns:

| Pattern | Description |
|---|---|
| **Unified** | Code and docs live in the same repository |
| **Separated** | Code in one repo, docs in a dedicated docs repo |
| **Multi-to-One** | Multiple code repos map to a single docs site repo |
| **One-to-Multi** | Single code repo maps to multiple distinct docs repos (e.g., Internal Docs vs Public API Docs) |
| **Multi-to-Multi** | Multiple code repos each map to their own docs repo |
| **Monorepo** | Single repo with multiple packages, each with independent doc paths |

---

# 6.9 Onboarding Flow Requirements

The system shall implement a guided onboarding flow for new users to ensure initial configuration is complete and first results are generated quickly.

## 6.9.1 Onboarding Goals

* **Feel Guided, Not Technical**: Simplify language and provide clear instructions for each step.
* **Be Skippable in Parts**: Allow users to bypass optional integrations (e.g., Zendesk, Discord) during initial setup.
* **Generate First Suggestion Quickly**: Trigger an initial scan during the final step to provide immediate value.
* **Avoid Overwhelming New Users**: Use progressive disclosure and avoid showing too many fields at once.

## 6.9.2 Onboarding Flow Structure (4 Steps)

1. **Step 1: Install GitHub App**
   * OAuth sign-in and GitHub App installation.
   * User selects which organization and repositories the app has access to (handled via standard GitHub App install flow).

2. **Step 2: Repository Selection & Mapping**
   * List all repositories accessible via the GitHub App installation.
   * User adds repositories to a "Monitored Repositories" list.
   * For each monitored repository, user configures: **"Where do docs live?"**
     * **Same repo** (default): User specifies the documentation path within the repo (e.g., `/docs`).
     * **Different repo**: User selects a separate docs repository from the available list.
   * Multiple code repos may point to the same docs repo (multi-to-one mapping).
   * User configures **Public Surface Paths** inline per repo (e.g., `/src/api`, `/src/public`) with sensible defaults provided.

3. **Step 3: Support Signals (Optional, Skippable)**
   * Connect external support channels: Discord, Slack, Zendesk, Gmail.
   * Each integration presented as a card with "Connect" or "Skip" action.
   * All integrations can be connected later from the Integrations Management page.

4. **Step 4: First Scan & Summary**
   * Display a summary of the configured setup (repos, mappings, integrations).
   * Trigger initial TLR indexing and analysis on all monitored repositories.
   * The first scan shall perform the following analysis:

     **a. Stale Documentation Detection (Highest Impact)**
     * Extract code entities from all documentation pages (code blocks, inline code, endpoint patterns, CLI examples, config keys).
     * Resolve each extracted entity against the indexed codebase.
     * Surface **unresolved references** as stale documentation — doc pages that reference functions, endpoints, config keys, or types that no longer exist in the code.
     * Example: "Your docs reference `getUserPreferences()` in 3 places, but this function no longer exists."

     **b. Undocumented Public Surface Detection**
     * Compare the CodeEntity index (all exported functions, endpoints, types within configured public surface paths) against what the docs actually reference.
     * Surface public API endpoints, exported SDK functions, and CLI commands that have **zero documentation references**.
     * Example: "12 of your 34 API endpoints have no documentation references."

     **c. Documentation Health Score**
     * Compute a single metric (0–100) summarizing documentation health:
       * Percentage of public surface entities with at least one doc reference (coverage).
       * Number of stale/unresolved references (freshness).
       * Number of doc pages with no code entity links (orphan docs).
     * Display as a prominent visual metric to establish the baseline the user will improve over time.
     * This score feeds into the "Investment" loop of the Hooked model (Section 3.2).

   * Show results in three categories: stale references, coverage gaps, and health score.
   * Lightweight prompt to invite team members (full management deferred to Team & Roles page).

### Deferred to Defaults / Post-Onboarding Dashboard

| Original Concept | Resolution |
|---|---|
| Role Selection | Inferred from GitHub permissions; configurable later in Team & Roles page |
| Documentation Enforcement Policy | Defaults to "Suggest" mode; configurable later in Repository Configuration page |
| Invite Team | Lightweight CTA in Step 4; full management via Team & Roles page |

## 6.9.3 Onboarding UX Requirements

* **Multi-step Progress Indicator**: Visible tracker showing current position and remaining steps.
* **Auto-Save**: Progress saved automatically after each step or field completion.
* **Return Later**: Allow users to leave the onboarding and resume from the last completed step.
* **Estimated Time Indicator**: Display target completion time (3 to 5 minutes).

---

# 6.10 Notification & Hook System

To facilitate the "Hooked" and habit-forming cycle, the notification system shall:

- **Trigger (External)**: Send timely, low-friction alerts via Slack, Discord, or Email when high-severity documentation drift is detected.
- **Action**: Use deep links in notifications that take the user directly to the dashboard's suggestion page, minimizing the clicks required to perform an update.
- **Variable Reward**: Notifications shall include a "Potential Impact" summary (e.g., "This correction addresses 5 recurring support tickets") to provide immediate perceived value.
- **Investment Feedback**: Upon completion of a documentation update, provide visual feedback on the improved "Organization Knowledge Score" to reinforce the value of the user's effort.

---

# 6.11 Agent Instruction System

The system shall accept user-supplied instructions that guide the AI agent's output quality, style, and behavior.

## 6.11.1 Instruction Sources (Two-Tiered)

**A. In-Repo Configuration & Instructions (Primary)**

* **Structured Config**: `.fluentdocs/config.yml` at the repository root. Defines mappings, versioning strategy, and automation tier limits.
* **Agent Instructions**: `.fluentdocs/instructions.md` at the repository root. Freeform markdown guiding AI output (style, tone, terminology).
* Versioned with the codebase and reviewable via PR.
* Repo-specific constraints override global organization defaults.

**B. Product Settings UI (Org / Project Level)**

* Admins edit global or per-project agent instructions via a dashboard editor.
* Purpose: quick overrides, sensitive info that should not be committed, or enterprise-only guidance.
* The UI shall display the effective (merged) configuration.

## 6.11.2 Instruction Scaffold Template

The default `.fluentdocs/instructions.md` template shall include:

* **Audience** — Who reads the docs and their technical level.
* **Writing Style** — Tone, voice, formatting preferences.
* **Terminology** — Preferred terms and words to avoid.
* **Structural Conventions** — Required sections, frontmatter fields, code example patterns.
* **Policies** — Rules for when specific doc types are required (e.g., every breaking change needs a migration guide).
* **Constraints** — Things the AI must never include (e.g., internal hostnames, credentials).
* **Additional Instructions** — Any other guidance.

## 6.11.3 Instruction Merge Order (Precedence)

1. **Event-specific payload** (PR diff, ticket excerpts) — highest priority for factual claims.
2. **Repo-level instructions** (`.fluentdocs/instructions.md`) — version-controlled, team-specific.
3. **Project-level instructions** from dashboard settings.
4. **Organization-level instructions** from dashboard settings.
5. **System defaults and templates** — lowest priority.

Repo instructions **extend** org/project instructions by default. They **override** only when there is a direct conflict.

---

# 6.12 Impacted Documentation Page Identification (Traceability Link Recovery)

The system shall use **Doc-to-Code Traceability Link Recovery (TLR)** to identify which documentation pages are affected by a code change. This is a pre-computed, entity-level mapping system — not a query-time search.

## 6.12.1 Core Principle: Doc-to-Code Direction

Rather than scanning documentation with code entities, the system shall:

1. **Extract code entities FROM documentation pages** — parse code blocks, inline code spans, API endpoint patterns, CLI commands, config keys, and error codes from Markdown/MDX content.
2. **Resolve each extracted entity against the actual codebase** — match it to its definition in the mapped code repository.
3. **Store the traceability link** — DocReference → CodeEntity, with section-level precision.

This direction is preferred because:
* Documentation is smaller than codebases, making extraction faster.
* Code entities in Markdown are trivially parseable (fenced blocks, inline code, endpoint patterns).
* It captures what docs *claim* about code — which is exactly what can become stale.
* Unresolved references (doc mentions something that doesn't exist in code) are **automatically detected as stale documentation**.

## 6.12.2 Code Entity Extraction from Documentation

The system shall extract the following entity types from documentation pages:

| Source | Entity Types | Example |
|---|---|---|
| Fenced code blocks (` ``` `) | Function calls, class names, imports, variable references | `getUserSettings(userId)` |
| Inline code (`` ` ` ``) | Function names, parameter names, type names, config keys | `maxRetries`, `UserProfile` |
| API endpoint patterns | HTTP verb + path | `GET /api/users/:id` |
| CLI command examples | Command + subcommand + flags | `fluentdocs scan --repo acme-api` |
| Environment/config references | Variable names | `API_BASE_URL`, `RATE_LIMIT_MAX` |
| Error code references | Error identifiers | `ERR_AUTH_EXPIRED`, `HTTP 429` |

Each extracted entity shall be stored as a **DocReference** with:
* The doc page and section heading where it was found.
* The line range within the doc page.
* The extraction source type (code_block, inline_code, endpoint, cli_command, config_key, error_code).
* The raw extracted text.

## 6.12.3 Code Entity Indexing

The system shall maintain a **CodeEntity** index by scanning the codebase for documentable identifiers:

* Functions and methods (name, signature, file path, line range).
* API endpoints / route definitions.
* Types, interfaces, and enums.
* CLI commands and subcommands.
* Exported constants and configuration keys.

Code entities shall be re-indexed on push to the default branch (incremental — only changed files).

## 6.12.4 Traceability Link Resolution

For each DocReference, the system shall attempt to resolve it against the CodeEntity index:

* **Resolved** — a matching CodeEntity is found. The link is stored with high confidence.
* **Unresolved** — no matching CodeEntity exists. The reference is flagged as **potentially stale documentation** (the doc references something that may have been renamed or deleted).

## 6.12.5 Impact Identification on PR

When a pull request is opened or updated:

1. **Extract modified code entities from the diff** — identify which CodeEntities were added, modified, renamed, or deleted.
2. **Look up TraceabilityLinks** for those entities — instant O(1) lookup, no searching required.
3. **Return impacted doc pages + sections** with high confidence.
4. **Flag broken links** — if a renamed/deleted entity still has DocReferences pointing to it, flag those doc sections as containing stale references.

## 6.12.6 Layer 2: Semantic Search (Complementary)

For conceptual matches that TLR cannot catch (e.g., a change to retry logic that conceptually relates to an "Error Handling Guide" even though no specific entity is shared):

* Generate a summary of the code change.
* Search against embedded doc page content chunks for semantic similarity.
* Results marked as **medium confidence** and presented alongside TLR results.

## 6.12.7 Layer 3: Human Confirmation

* Present all identified pages (TLR + semantic) to the user with confidence tiers.
* Allow users to confirm, remove false positives, or add missed pages.
* User confirmations feed back into the traceability index as verified links.

## 6.12.8 Index Maintenance

The traceability index shall be refreshed:

* **On push to default branch** — re-index changed code files for new/removed CodeEntities; re-scan changed doc pages for new/removed DocReferences.
* **On docs repo change** — re-parse changed doc pages and re-resolve references.
* **Periodic full sync** — weekly full re-index to catch drift.
* **On-demand** — user triggers re-index from dashboard.
* **During first scan** — full initial indexing of all configured repositories.

---

# 6.13 AI Safety & Hallucination Reduction

The system shall enforce the following safeguards on all AI-generated content:

## 6.13.1 Evidence Grounding

* Never assert API shapes, parameter names, or endpoint behaviors without schema or source code evidence.
* If schema or source code is not found, output: "Schema not available — requires human authoring" and mark the claim as unverified.
* Include the full source code of changed functions/endpoints in the AI context, not just diffs.

## 6.13.2 Structured Evidence Gathering

* Before generating prose, the AI shall output a structured list of claims with linked evidence and confidence level.
* Claims without evidence shall be flagged or omitted from the draft.
* Per-claim confidence scoring shall highlight uncertain sections for human review.

## 6.13.3 Source Citation

* Cite sources inline (PR links, ticket IDs, file paths, line numbers).
* Include a "Why I suggested this" trace explaining the reasoning chain.
* Remove or mask any PII from ticket excerpts before including in drafts.

## 6.13.4 Graceful Degradation

* If evidence is weak, return a high-level suggestion only and mark it as "Needs Human Research".
* Never generate detailed technical documentation from insufficient context.
* A confident, detailed, wrong draft is worse than a vague, honest suggestion.

## 6.13.5 Output Controls

* All AI-generated content shall be labeled as "Draft from Agent".
* Require human approval before any draft is published or turned into a PR.
* Diff generated drafts against existing documentation to detect contradictions with unchanged content.

---

# 6.14 Public Surface Detection

The system shall provide multiple methods to identify which code constitutes the public-facing surface (API, SDK, CLI) versus internal implementation.

## 6.14.1 User-Configured Paths (Primary)

* Users define public surface paths during onboarding and in repository configuration (e.g., `/src/api`, `/src/public`, `/endpoints`).
* Users define excluded paths for internal code (e.g., `/src/internal`, `/tests`, `/scripts`).

## 6.14.2 Convention-Based Detection (Automatic)

The system shall scan for common indicators:

* **OpenAPI / Swagger spec files**: `openapi.yaml`, `swagger.json`.
* **Package entry points**: `package.json` `main`, `exports`, `types` fields; `setup.py` / `pyproject.toml` entry points.
* **Export analysis**: Modules explicitly exported from package index files (`index.ts`, `__init__.py`).
* **Route/endpoint definitions**: Express routes, FastAPI decorators, Spring annotations.
* **CLI entry points**: `bin` field in `package.json`, `console_scripts` in Python.

## 6.14.3 Annotation-Based Detection

* Recognize code annotations/decorators: `@public`, `@api`, `@internal`, `@deprecated`, `/** @public */` JSDoc tags.
* Files or functions marked `@internal` shall be excluded from documentation suggestions.

## 6.14.4 Heuristic Fallback

* If no explicit configuration or annotations exist, treat all changes in non-test, non-config directories as potentially public.
* Flag these with lower confidence and ask the user to confirm during suggestion review.

---

# 7. Public Landing Page Requirements

## 7.1 Landing Page Sections

The landing page shall include:

1. Hero Section

2. Problem Section

3. How It Works

   * During Release detection
   * Post Release monitoring
   * AI draft generation

4. Integrations Section

   * GitHub integration
   * Zendesk, Discord, Gmail, Slack, etc connectors

5. Use Cases

   * Technical writers
   * Engineering managers
   * Support leads
   * DevRel teams

7. Pricing Overview

8. FAQ

---

# 8. Trigger Engine Specification

The system shall implement rule-based triggers.

## 8.1 3-Tier Automation Strategy

To balance developer trust with automation power, the system shall implement a 3-tier automation ladder:

### Tier 1 — Inline PR Comment (Default Behavior)
When detecting a documentation gap:
* Post a structured comment in the code PR with action buttons.
* Never auto-write to repos.
* Provides high value with zero risk.

### Tier 2 — One-Click Draft PR Creation (Recommended Default After Trust)
When a user clicks the action button:
* Create a draft PR in the docs repo.
* Clearly mark as `generated-by-platform` and `draft`.
* Never merge automatically.

### Tier 3 — Auto Draft PR (Opt-in Only)
For mature teams configured via `.fluentdocs/config.yml`:
* Auto-creates draft PR when conditions are met (e.g. Breaking change detected + High confidence match + Version mapping known).
* Never auto-merge.

*Future Vision*: Block merge if breaking change detected without migration guide and policy requires docs.

## 8.2 During Release Triggers

Trigger when:

* PR modifies public API file path
* OpenAPI file modified
* Schema file modified
* Breaking keyword detected

Action:

* Generate suggestion
* Post PR comment
* Assign severity

## 8.3 After Release Triggers

Trigger when:

* Release published
* Major version increment detected
* Repeated issue cluster
* Repeated Zendesk ticket cluster
* High-density Discord/Slack discussion

Action:

* Generate FAQ or migration draft
* Notify assigned roles
* Add to dashboard feed

---

# 9. Configuration Schema

The system shall be configurable via a `.fluentdocs/config.yml` file placed in the monitored code repository. 

*Example Mockup:*
```yaml
versioning:
  strategy: directory
  default_version: v2
  mappings:
    - code_branch: "release/v1"
      docs_path: "/docs/v1"
    - code_branch: "main"
      docs_path: "/docs/v2"

automation:
  tier: 3
  create_draft_on_gap: true
  only_on_breaking: true
  confidence_threshold: 0.85
  target_docs_repo: "acme-corp/docs-site"
```

---

# 10. Severity Model

Severity shall be calculated using weighted scoring.

Example formula:

Impact Score =
W1 × Ticket Frequency +
W2 × API Surface Change +
W3 × Enterprise Ticket Flag +
W4 × Breaking Change Indicator

Where weights W1, W2, W3, W4 are configurable.

Severity Levels:

* Critical
* High
* Medium
* Low

---

# 10. Roles and Permissions (RBAC)

Roles:

* Owner
* Technical Writer
* Engineer
* Support Lead
* Viewer

Permissions shall control:

* Draft creation
* Draft publishing
* Suggestion rejection
* Integration management

---

# 11. Non-Functional Requirements

## 11.1 Performance

* PR analysis must complete within 60 seconds
* Dashboard load time less than 3 seconds
* Suggestion generation less than 30 seconds

## 11.2 Security

* OAuth for integrations
* Encrypted data storage
* Audit logging
* Scoped GitHub App permissions

## 11.3 Scalability

* Support multi-repository organizations
* Support high ticket volumes
* Support multi-team roles

## 11.4 Reliability

* Retry failed webhook processing
* Maintain idempotent event handling

---

# 12. Data Model (High-Level)

Entities:

* Organization
* Project
* User
* ProjectMember
* Repository
* RepoMapping (code repo → docs repo)
* AgentInstruction
* DocPage
* CodeEntity (indexed code identifiers: functions, endpoints, types, CLI commands)
* DocReference (code entities extracted from documentation pages; the `resolvedEntityId` field on this entity serves as the traceability link to CodeEntity — no separate TraceabilityLink entity is needed)
* Integration
* Suggestion
* SuggestionEvidence
* Draft
* SupportSignal
* PullRequest

Relationships:

* Organization contains one or more Projects
* Project contains Repositories, Integrations, AgentInstructions, and Members
* Repository belongs to one or more Projects
* RepoMapping links a code Repository to a docs Repository within a Project
* DocPage belongs to a docs Repository
* DocReference is extracted from a DocPage (code entities found in doc content)
* CodeEntity belongs to a code Repository (indexed from source code)
* DocReference.resolvedEntityId links to a CodeEntity (the doc-to-code traceability link)
* Unresolved DocReferences (resolvedEntityId is null) indicate stale documentation
* PR triggers Suggestion (with linked Evidence and TraceabilityLink-identified impacted pages)
* Suggestion generates Draft
* Draft optionally generates Docs PR
* SupportSignal cluster generates Suggestion

---

# 13. MVP Scope Constraints

MVP includes:

* GitHub PR monitoring
* Release detection
* GitHub Issues clustering
* Zendesk, Discord, Slack, and Gmail clustering
* Onboarding flow (4-step guided setup with repository mapping)
* Agent instruction system (in-repo file + project-level UI)
* Evidence-grounded draft generation with hallucination safeguards
* Impacted doc page identification (keyword + semantic layers)
* Dashboard feed (Prioritization, Integrations, Team, Repo Config, Agent Instructions)
* PR comment posting
* Single implicit project per organization

MVP excludes:

* Full CI integration
* Deep analytics modeling
* Automated publishing
* Reference documentation generation
* Multi-project UI (data model supports it; UI deferred)
* Annotation-based public surface detection (convention + user-configured paths only for MVP)

---

# 14. Success Metrics

* Percentage of PRs with documentation suggestions
* Suggestion acceptance rate
* Time from PR merge to doc update
* Reduction in repeated issue frequency
* Reduction in Zendesk ticket clusters
* Monthly recurring revenue growth

---

# 15. Future Enhancements (Post-MVP)

* Multi-project/workspace UI
* Annotation-based public surface detection (`@public`, `@internal`)
* Drift scoring over time
* Automated changelog generation
* CMS integrations
* Search analytics integration
* Advanced ML clustering
* Instruction template marketplace (share instruction profiles across teams)

---

# 16. Summary

The MVP shall:

Monitor during release and after release signals
Generate evidence-backed documentation suggestions
Enable draft creation and PR linking
Provide prioritization dashboard
Integrate with GitHub, GitHub Issues, Zendesk, Discord, Slack, and Gmail
Follow behavioral design principles (Hooked model) to tailor the platform's, message, features, call to action etc in order to increase adoption and usage. 
Focus strictly on non-reference documentation

---
