# DevFlow API Token Authentication - Implementation Plan

## Overview

Enable external applications (like timer-desktop) to authenticate with DevFlow using API tokens. Users can either:
1. Generate tokens manually in DevFlow settings
2. Login via browser from the external app and receive a token automatically

---

## DevFlow Backend Changes

### 1. ApiToken Model

**File:** `api/models/ApiToken.js`

```javascript
const ApiTokenSchema = new Schema({
  userId: { type: ObjectId, ref: 'Profile', required: true },
  token: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },        // "timer-desktop", "my script"
  lastUsedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: null }       // null = never expires
})
```

### 2. Auth Middleware Update

**File:** `api/config/auth.js`

Add bearer token check before session check:

```javascript
// Check for API token first
const bearer = req.headers.authorization?.replace('Bearer ', '')
if (bearer) {
  const apiToken = await ApiToken.findOne({ token: bearer })
  if (apiToken && (!apiToken.expiresAt || apiToken.expiresAt > new Date())) {
    req.user = await Profile.findById(apiToken.userId)
    req.apiToken = apiToken  // flag that this is token auth
    apiToken.lastUsedAt = new Date()
    await apiToken.save()
    return next()
  }
  return res.status(401).json({ error: 'Invalid or expired token' })
}
// Fall back to session auth...
```

### 3. API Token Management Routes

**File:** `api/routes/apiTokens.js`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tokens` | List user's tokens (without exposing full token) |
| `POST` | `/api/tokens` | Create new token |
| `DELETE` | `/api/tokens/:id` | Revoke a token |

**Response for POST /api/tokens:**
```json
{
  "_id": "abc123",
  "name": "timer-desktop",
  "token": "df_xxxxxxxxxxxxxxxxxxxx",
  "createdAt": "2026-01-06T..."
}
```

**Response for GET /api/tokens:**
```json
[
  {
    "_id": "abc123",
    "name": "timer-desktop",
    "tokenPrefix": "df_xxxx...xxxx",
    "lastUsedAt": "2026-01-06T...",
    "createdAt": "2026-01-05T..."
  }
]
```

### 4. External App Auth Endpoint

**File:** `api/routes/auth.js` (add to existing)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/auth/external/verify` | Verify session, return redirect with token |

**Query params:**
- `app` - App name (e.g., "timer-desktop")
- `redirect_uri` - Where to redirect with token (must be `http://localhost:*` or registered protocol)

**Flow:**
1. Check if user is authenticated (session)
2. If not, redirect to login with `returnTo` set
3. If yes, generate token with `name = app`
4. Redirect to `redirect_uri?token=xxx`

---

## DevFlow Frontend Changes

### 1. Token Authorization Page

**File:** `pages/auth/authorize.vue`

Shown when user arrives from external app. Displays:
- "Authorize **{app}** to access your account?"
- Confirm / Cancel buttons
- On confirm: calls backend, redirects with token

### 2. Token Management in Settings

**File:** `pages/settings/tokens.vue` (or add section to existing settings)

- List all tokens (name, created date, last used)
- "Create Token" button -> modal with name input -> shows token once
- Delete button per token

---

## Auth Flow Specification (for timer-desktop)

### Step-by-step flow

```
1. User clicks "Login with DevFlow" in timer-desktop

2. timer-desktop starts temporary HTTP server:
   - Pick random available port (e.g., 9876-9976)
   - Server listens for single request then shuts down

3. timer-desktop opens system browser to:
   https://devflow.com/auth/authorize?app=timer-desktop&redirect_uri=http://localhost:{PORT}/callback

4. In browser:
   - If not logged in -> redirected to login -> then back to authorize
   - User sees "Authorize timer-desktop?"
   - User clicks "Authorize"

5. DevFlow backend:
   - Creates ApiToken with name="timer-desktop"
   - Redirects to: http://localhost:{PORT}/callback?token=df_xxxxx

6. timer-desktop local server:
   - Receives request with token in query string
   - Responds with "Success! You can close this tab." HTML
   - Shuts down server
   - Stores token securely

7. timer-desktop now uses token for all API requests:
   Authorization: Bearer df_xxxxx
```

### Security considerations for timer-desktop

1. **Validate redirect origin** - Only accept connections from `127.0.0.1`
2. **Use random port** - Avoid port conflicts
3. **Timeout** - Close server after 2-3 minutes if no callback
4. **Store token securely** - Use OS keychain via Tauri's secure storage
5. **Handle errors** - `?error=denied` if user cancels

### Timer-desktop code outline

```javascript
import { open } from '@tauri-apps/plugin-shell'
import { createServer } from 'http' // or Tauri equivalent

async function loginWithDevFlow() {
  const port = 9876 + Math.floor(Math.random() * 100)
  const DEVFLOW_URL = 'https://devflow.com' // or localhost:3000 for dev

  return new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      const url = new URL(req.url, `http://localhost:${port}`)

      if (url.pathname === '/callback') {
        const token = url.searchParams.get('token')
        const error = url.searchParams.get('error')

        if (error) {
          res.writeHead(200, { 'Content-Type': 'text/html' })
          res.end('<h1>Authorization cancelled</h1>')
          server.close()
          reject(new Error(error))
          return
        }

        res.writeHead(200, { 'Content-Type': 'text/html' })
        res.end('<h1>Success! You can close this tab.</h1><script>window.close()</script>')
        server.close()
        resolve(token)
      }
    })

    server.listen(port, '127.0.0.1', () => {
      const authUrl = `${DEVFLOW_URL}/auth/authorize?app=timer-desktop&redirect_uri=http://localhost:${port}/callback`
      open(authUrl) // Opens system browser
    })

    // Timeout
    setTimeout(() => {
      server.close()
      reject(new Error('Authentication timeout'))
    }, 180000) // 3 minutes
  })
}
```

---

## API Endpoints Summary (for timer-desktop)

All requests include header: `Authorization: Bearer {token}`

### Time Entries

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/time-entries` | List entries (supports `?from=&to=` query) |
| `POST` | `/api/time-entries` | Create entry |
| `PUT` | `/api/time-entries/:id` | Update entry |
| `DELETE` | `/api/time-entries/:id` | Delete entry |
| `POST` | `/api/time-entries/start` | Start timer |
| `POST` | `/api/time-entries/stop` | Stop timer |

### Supporting data

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/projects` | List projects |
| `GET` | `/api/cards` | List cards (tasks) |
| `GET` | `/api/tags` | List tags |
| `GET` | `/api/auth/me` | Get current user info |

---

## Token Format

Prefix tokens for easy identification:
```
df_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```
- `df_` prefix = DevFlow token
- 32 random characters (crypto.randomBytes(24).toString('base64url'))

---

## Error Responses

All API errors return:
```json
{
  "error": "Error message here"
}
```

| Status | Meaning |
|--------|---------|
| `401` | Invalid/expired token or not authenticated |
| `403` | Valid token but no permission for this resource |
| `404` | Resource not found |
| `500` | Server error |

---

## Testing the Flow

1. **Manual token:** Create token in DevFlow settings, use in timer-desktop
2. **Browser flow:** Use the full authorize flow with localhost callback
3. **Verify:** Call `GET /api/auth/me` to confirm token works
