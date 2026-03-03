export interface AuthorizePageParams {
    clientId: string;
    redirectUri: string;
    state: string;
    codeChallenge: string;
    codeChallengeMethod: string;
}

export function renderAuthorizePage(params: AuthorizePageParams): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>charlieplan-mcp — Authorization</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #0f172a;
            color: #e2e8f0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .card {
            background: #1e293b;
            border: 1px solid #334155;
            border-radius: 12px;
            padding: 2rem;
            max-width: 420px;
            width: 90%;
        }
        h1 { font-size: 1.25rem; margin-bottom: 0.5rem; }
        .subtitle { color: #94a3b8; font-size: 0.875rem; margin-bottom: 1.5rem; }
        label { display: block; font-size: 0.875rem; margin-bottom: 0.5rem; color: #cbd5e1; }
        input[type="password"] {
            width: 100%;
            padding: 0.75rem;
            background: #0f172a;
            border: 1px solid #475569;
            border-radius: 8px;
            color: #e2e8f0;
            font-size: 0.875rem;
            font-family: monospace;
        }
        input:focus { outline: none; border-color: #3b82f6; }
        button {
            width: 100%;
            padding: 0.75rem;
            margin-top: 1rem;
            background: #3b82f6;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 0.875rem;
            font-weight: 600;
            cursor: pointer;
        }
        button:hover { background: #2563eb; }
        .help {
            margin-top: 1rem;
            font-size: 0.75rem;
            color: #64748b;
            line-height: 1.5;
        }
    </style>
</head>
<body>
    <div class="card">
        <h1>charlieplan-mcp Authorization</h1>
        <p class="subtitle">
            Claude is requesting access to your Planka board.
            Enter your Planka API token to authorize.
        </p>
        <form method="POST" action="/oauth/authorize">
            <input type="hidden" name="client_id" value="${escapeHtml(params.clientId)}">
            <input type="hidden" name="redirect_uri" value="${escapeHtml(params.redirectUri)}">
            <input type="hidden" name="state" value="${escapeHtml(params.state)}">
            <input type="hidden" name="code_challenge" value="${escapeHtml(params.codeChallenge)}">
            <input type="hidden" name="code_challenge_method" value="${escapeHtml(params.codeChallengeMethod)}">

            <label for="token">Planka API Token</label>
            <input
                type="password"
                id="token"
                name="planka_token"
                placeholder="eyJhbGciOiJIUzI1NiIs..."
                required
                autofocus
            >

            <button type="submit">Authorize</button>

            <p class="help">
                Your token is encrypted in transit and never stored on our servers.
                Claude will use it to access Planka on your behalf.
            </p>
        </form>
    </div>
</body>
</html>`;
}

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
