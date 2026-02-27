"use client";

import React, { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import DraftEditorToolbar from "@/components/dashboard/draft-editor/DraftEditorToolbar";
import DiffReviewView, { DiffReviewViewHandle } from "@/components/dashboard/draft-editor/DiffReviewView";
import MarkdownEditor, { MarkdownEditorHandle } from "@/components/dashboard/draft-editor/MarkdownEditor";
import MarkdownPreview from "@/components/dashboard/draft-editor/MarkdownPreview";
import ClaimsPanel, { ClaimData } from "@/components/dashboard/draft-editor/ClaimsPanel";
import ResizablePanes from "@/components/dashboard/draft-editor/ResizablePanes";
import AiRefinePopover from "@/components/dashboard/draft-editor/AiRefinePopover";
import { DocPageInfo } from "@/components/dashboard/draft-editor/DocPageSwitcher";
import { PanelRightOpen } from "lucide-react";

// ─── Mock Data ────────────────────────────────────────────────────────────────
// Simulates the existing DocPage content (original documentation)
const MOCK_ORIGINAL_CONTENT = `# User Authentication API

## Overview

The User Authentication API provides endpoints for user login, registration, and session management.

## Login

### \`POST /api/auth/login\`

Authenticates a user with email and password.

**Request Body:**

\`\`\`json
{
  "email": "user@example.com",
  "password": "securepassword"
}
\`\`\`

**Response:**

\`\`\`json
{
  "token": "jwt-token-here",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
\`\`\`

## Registration

### \`POST /api/auth/register\`

Creates a new user account.

**Request Body:**

\`\`\`json
{
  "email": "newuser@example.com",
  "password": "securepassword",
  "name": "Jane Doe"
}
\`\`\`

## Error Handling

All authentication errors return a standard error response:

\`\`\`json
{
  "message": "Invalid credentials"
}
\`\`\`
`;

// Simulates the AI-generated draft content (suggested changes)
const MOCK_DRAFT_CONTENT = `# User Authentication API

## Overview

The User Authentication API provides endpoints for user login, registration, session management, and token refresh.

## Login

### \`POST /api/auth/login\`

Authenticates a user with a credentials object containing email and password. Returns a JWT access token and a refresh token.

**Request Body:**

\`\`\`json
{
  "credentials": {
    "email": "user@example.com",
    "password": "securepassword"
  }
}
\`\`\`

**Response:**

\`\`\`json
{
  "accessToken": "jwt-access-token",
  "refreshToken": "jwt-refresh-token",
  "expiresIn": 3600,
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  }
}
\`\`\`

## Registration

### \`POST /api/auth/register\`

Creates a new user account. A \`role\` field can optionally be provided for admin-created accounts.

**Request Body:**

\`\`\`json
{
  "email": "newuser@example.com",
  "password": "securepassword",
  "name": "Jane Doe",
  "role": "user"
}
\`\`\`

## Token Refresh

### \`POST /api/auth/refresh\`

Refreshes an expired access token using a valid refresh token.

**Request Body:**

\`\`\`json
{
  "refreshToken": "jwt-refresh-token"
}
\`\`\`

**Response:**

\`\`\`json
{
  "accessToken": "new-jwt-access-token",
  "expiresIn": 3600
}
\`\`\`

## Error Handling

All authentication errors return a standard error response with an error code:

\`\`\`json
{
  "message": "Invalid credentials",
  "code": "AUTH_INVALID_CREDENTIALS"
}
\`\`\`
`;

// Mock structured claims with evidence
const MOCK_CLAIMS: ClaimData[] = [
    {
        id: "claim-1",
        statement: "Login endpoint now accepts a credentials object instead of flat email/password fields",
        confidence: "high",
        startLine: 9,
        endLine: 22,
        suggestedText: "### `POST /api/auth/login`\\n\\nAuthenticates a user with a credentials object containing email and password. Returns a JWT access token and a refresh token.\\n\\n**Request Body:**\\n\\n```json\\n{\\n  \"credentials\": {\\n    \"email\": \"user@example.com\",\\n    \"password\": \"securepassword\"\\n  }\\n}\\n```",
        originalText: "### `POST /api/auth/login`\\n\\nAuthenticates a user with email and password.\\n\\n**Request Body:**\\n\\n```json\\n{\\n  \"email\": \"user@example.com\",\\n  \"password\": \"securepassword\"\\n}\\n```",
        status: "pending",
        evidence: {
            type: "diff",
            content: `- async function loginUser(email: string, password: string) {\n+ async function loginUser(credentials: UserCredentials) {\n+   const { email, password } = credentials;`,
            filePath: "src/controllers/auth.ts",
            sourceLink: "https://github.com/org/repo/pull/142/files#L45",
        },
    },
    {
        id: "claim-2",
        statement: "Login response now includes refreshToken and expiresIn fields, and the token field was renamed to accessToken",
        confidence: "high",
        startLine: 24,
        endLine: 38,
        suggestedText: "**Response:**\\n\\n```json\\n{\\n  \"accessToken\": \"jwt-access-token\",\\n  \"refreshToken\": \"jwt-refresh-token\",\\n  \"expiresIn\": 3600,\\n  \"user\": {\\n    \"id\": \"user-id\",\\n    \"email\": \"user@example.com\",\\n    \"name\": \"John Doe\",\\n    \"role\": \"user\"\\n  }\\n}\\n```",
        originalText: "**Response:**\\n\\n```json\\n{\\n  \"token\": \"jwt-token-here\",\\n  \"user\": {\\n    \"id\": \"user-id\",\\n    \"email\": \"user@example.com\",\\n    \"name\": \"John Doe\"\\n  }\\n}\\n```",
        status: "pending",
        evidence: {
            type: "source_code",
            content: `interface LoginResponse {\n  accessToken: string;\n  refreshToken: string;\n  expiresIn: number;\n  user: UserProfile;\n}`,
            filePath: "src/types/auth.ts",
            sourceLink: "https://github.com/org/repo/pull/142/files#L12",
        },
    },
    {
        id: "claim-3",
        statement: "Registration endpoint now supports an optional role field for admin-created accounts",
        confidence: "medium",
        startLine: 46,
        endLine: 55,
        suggestedText: "**Request Body:**\\n\\n```json\\n{\\n  \"email\": \"newuser@example.com\",\\n  \"password\": \"securepassword\",\\n  \"name\": \"Jane Doe\",\\n  \"role\": \"user\"\\n}\\n```",
        originalText: "**Request Body:**\\n\\n```json\\n{\\n  \"email\": \"newuser@example.com\",\\n  \"password\": \"securepassword\",\\n  \"name\": \"Jane Doe\"\\n}\\n```",
        status: "pending",
        evidence: {
            type: "diff",
            content: `+ role?: 'user' | 'admin' | 'editor'; // Optional, defaults to 'user'`,
            filePath: "src/types/auth.ts",
            sourceLink: "https://github.com/org/repo/pull/142/files#L28",
        },
    },
    {
        id: "claim-4",
        statement: "New /api/auth/refresh endpoint added for token refresh flow",
        confidence: "high",
        startLine: 57,
        endLine: 76,
        suggestedText: "## Token Refresh\\n\\n### `POST /api/auth/refresh`\\n\\nRefreshes an expired access token using a valid refresh token.\\n\\n**Request Body:**\\n\\n```json\\n{\\n  \"refreshToken\": \"jwt-refresh-token\"\\n}\\n```\\n\\n**Response:**\\n\\n```json\\n{\\n  \"accessToken\": \"new-jwt-access-token\",\\n  \"expiresIn\": 3600\\n}\\n```",
        originalText: "",
        status: "pending",
        evidence: {
            type: "source_code",
            content: `router.post('/api/auth/refresh', async (req, res) => {\n  const { refreshToken } = req.body;\n  const newAccessToken = await tokenService.refresh(refreshToken);\n  res.json({ accessToken: newAccessToken, expiresIn: 3600 });\n});`,
            filePath: "src/routes/auth.ts",
            sourceLink: "https://github.com/org/repo/pull/142/files#L89",
        },
    },
    {
        id: "claim-5",
        statement: "Error responses now include a machine-readable error code field",
        confidence: "low",
        startLine: 78,
        endLine: 87,
        suggestedText: "\"message\": \"Invalid credentials\",\\n  \"code\": \"AUTH_INVALID_CREDENTIALS\"",
        originalText: "\"message\": \"Invalid credentials\"",
        status: "pending",
        evidence: {
            type: "ticket",
            content: "Multiple support tickets requesting machine-readable error codes for programmatic error handling in client SDKs.",
            filePath: null,
            sourceLink: "https://zendesk.example.com/tickets/cluster/auth-errors",
        },
    },
];

const MOCK_AI_TRACE_LOG = `Reasoning chain:

1. Detected PR #142 modifies auth controller and types.
2. Extracted identifiers: loginUser, UserCredentials, LoginResponse, refreshToken.
3. Searched docs repo — found "docs/api/authentication.md" with high confidence match.
4. Compared function signatures: loginUser(email, password) → loginUser(credentials).
5. Identified new endpoint: POST /api/auth/refresh — no existing documentation.
6. Cross-referenced 5 Zendesk tickets about error codes — low confidence claim added.
7. Generated draft incorporating all changes with structured claims.`;

const MOCK_DOC_PAGES: DocPageInfo[] = [
    {
        id: "doc-1",
        title: "Authentication API",
        path: "docs/api/auth.md",
        confidence: "high",
    },
    {
        id: "doc-2",
        title: "User Profile Management",
        path: "docs/api/users.md",
        confidence: "medium",
    },
];

// ─── Page Component ───────────────────────────────────────────────────────────

export default function DraftEditorPage() {
    const router = useRouter();
    const [mode, setMode] = useState<"review" | "edit">("review");
    const [isClaimsPanelOpen, setIsClaimsPanelOpen] = useState(true);
    const [draftContent, setDraftContent] = useState(MOCK_DRAFT_CONTENT);
    const [claims, setClaims] = useState<ClaimData[]>(MOCK_CLAIMS);
    const [activeClaim, setActiveClaim] = useState<string | null>(null);
    const [activePageId, setActivePageId] = useState("doc-1");
    const [docPages, setDocPages] = useState<DocPageInfo[]>(MOCK_DOC_PAGES);

    // Refs for scrolling to claims
    const diffViewRef = useRef<DiffReviewViewHandle>(null);
    const markdownEditorRef = useRef<MarkdownEditorHandle>(null);

    // Handle accepting a claim
    const handleAcceptClaim = useCallback((claimId: string) => {
        setClaims((prev) =>
            prev.map((c) => (c.id === claimId ? { ...c, status: "accepted" as const } : c))
        );
    }, []);

    // Handle rejecting a claim — reverts the draft content for this claim
    const handleRejectClaim = useCallback((claimId: string) => {
        setClaims((prev) =>
            prev.map((c) => (c.id === claimId ? { ...c, status: "rejected" as const } : c))
        );

        // Find the claim and revert its content in the draft
        const claim = claims.find((c) => c.id === claimId);
        if (claim && claim.suggestedText && claim.originalText) {
            if (mode === "edit" && markdownEditorRef.current) {
                // Use robust CodeMirror state tracking for edits
                const updatedContent = markdownEditorRef.current.revertClaim(claimId, claim.originalText);
                if (updatedContent !== undefined) {
                    setDraftContent(updatedContent);
                }
            } else {
                // Fallback for review mode where editor is unmounted
                setDraftContent((prev) => {
                    const normalizedSuggested = claim.suggestedText.replace(/\\n/g, "\n");
                    const normalizedOriginal = claim.originalText.replace(/\\n/g, "\n");

                    if (prev.includes(normalizedSuggested)) {
                        return prev.replace(normalizedSuggested, normalizedOriginal);
                    }
                    return prev;
                });
            }
        }
    }, [claims, mode]);

    // Handle clicking a claim to highlight in editor
    const handleClaimClick = useCallback((claimId: string) => {
        setActiveClaim(claimId);
        const claim = claims.find((c) => c.id === claimId);
        if (!claim) return;

        // Scroll to the relevant line in the active view
        if (mode === "review") {
            diffViewRef.current?.scrollToLine(claim.startLine);
        } else {
            // Use robust CodeMirror marker
            markdownEditorRef.current?.scrollToClaim(claimId);
        }
    }, [claims, mode]);

    const handleImportPage = useCallback(() => {
        const newPage: DocPageInfo = {
            id: `doc-${Date.now()}`,
            title: "New Page Name",
            path: "docs/new-page.md",
            confidence: "low",
            isImported: true,
        };
        setDocPages((prev) => [...prev, newPage]);
        setActivePageId(newPage.id);
    }, []);

    return (
        <div className="fixed inset-0 flex flex-col bg-slate-50 dark:bg-slate-950 z-40">
            {/* Toolbar */}
            <DraftEditorToolbar
                title="Update User Authentication API Documentation"
                status="draft_agent"
                mode={mode}
                isClaimsPanelOpen={isClaimsPanelOpen}
                docPages={docPages}
                activePageId={activePageId}
                onBack={() => router.push("/dashboard")}
                onModeChange={setMode}
                onToggleClaimsPanel={() => setIsClaimsPanelOpen(!isClaimsPanelOpen)}
                onSave={() => console.log("Save draft")}
                onCreatePr={() => console.log("Create PR")}
                onReject={() => console.log("Reject draft")}
                onPageChange={setActivePageId}
                onImportPage={handleImportPage}
            />

            {/* Main content area */}
            <div className="flex-1 flex overflow-hidden">
                {/* Editor/Diff pane */}
                <div className="flex-1 flex overflow-hidden p-4 gap-4 relative">
                    {mode === "review" ? (
                        /* Review Mode — side-by-side diff */
                        <div className="flex-1 min-w-0">
                            <DiffReviewView
                                ref={diffViewRef}
                                originalContent={MOCK_ORIGINAL_CONTENT}
                                draftContent={draftContent}
                            />
                        </div>
                    ) : (
                        /* Edit Mode — resizable editor + preview side by side */
                        <div className="flex-1 min-w-0 flex flex-col relative">
                            <ResizablePanes
                                key={activePageId} // Remount editor to re-initialize range sets on page switch
                                leftLabel="Editor"
                                rightLabel="Preview"
                                leftPane={
                                    <MarkdownEditor
                                        ref={markdownEditorRef}
                                        content={draftContent}
                                        onChange={setDraftContent}
                                        initialClaims={claims.filter((c) => c.status !== "rejected")}
                                        activeClaimId={activeClaim}
                                    />
                                }
                                rightPane={
                                    <MarkdownPreview content={draftContent} />
                                }
                            />
                            {/* AI Refine Button available in Edit mode */}
                            <AiRefinePopover isVisible={true} />
                        </div>
                    )}
                </div>

                {/* Claims panel — right sidebar */}
                {isClaimsPanelOpen ? (
                    <div className="w-80 xl:w-96 shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                        <ClaimsPanel
                            claims={claims} // Show all claims so user can see rejections
                            aiTraceLog={MOCK_AI_TRACE_LOG}
                            onAcceptClaim={handleAcceptClaim}
                            onRejectClaim={handleRejectClaim}
                            onClaimClick={handleClaimClick}
                            activeClaim={activeClaim}
                        />
                    </div>
                ) : (
                    /* Collapsed: show a floating open button */
                    <button
                        onClick={() => setIsClaimsPanelOpen(true)}
                        className="absolute right-4 top-20 p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm transition-colors z-10"
                        title="Open claims panel"
                    >
                        <PanelRightOpen className="w-4 h-4" />
                    </button>
                )}
            </div>
        </div>
    );
}
