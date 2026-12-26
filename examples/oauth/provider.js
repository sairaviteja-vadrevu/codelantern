import { createHash, randomBytes } from 'node:crypto'
import { createRemoteJWKSet, jwtVerify } from 'jose'

const { CLIENT_ID, CLIENT_SECRET, OIDC_ISSUER = 'https://accounts.google.com', SITE = 'http://localhost:3000' } = process.env
const callback = `${SITE}/callback`
const random = () => randomBytes(32).toString('base64url')

// Google writes down all its addresses in one place. So do most others.
const about = await fetch(`${OIDC_ISSUER}/.well-known/openid-configuration`).then((r) => r.json())
const publicKeys = createRemoteJWKSet(new URL(about.jwks_uri))

/** Where to send the browser, and what we must remember until it comes back */
export function begin() {
  const saved = { state: random(), nonce: random(), verifier: random() }
  const query = new URLSearchParams({
    client_id: CLIENT_ID, redirect_uri: callback, response_type: 'code',
    scope: 'openid email profile', // ask for no more than you need
    state: saved.state, nonce: saved.nonce,
    code_challenge: createHash('sha256').update(saved.verifier).digest('base64url'), code_challenge_method: 'S256',
  })
  return { url: `${about.authorization_endpoint}?${query}`, saved }
}

/** Swaps the code for a signed note about the person. Throws if anything is odd. */
export async function finish(code, state, saved) {
  if (state !== saved.state) throw new Error('This answer belongs to another login')
  // From our server to theirs. The browser never sees the secret.
  const reply = await fetch(about.token_endpoint, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'authorization_code', code, redirect_uri: callback,
      client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code_verifier: saved.verifier,
    }),
  })
  if (!reply.ok) throw new Error('The code was not accepted')
  const { id_token } = await reply.json()
  const { payload } = await jwtVerify(id_token, publicKeys, {
    algorithms: ['RS256'], audience: CLIENT_ID, issuer: about.issuer, requiredClaims: ['exp', 'sub'],
  })
  if (payload.nonce !== saved.nonce) throw new Error('This note belongs to another login')
  return payload
}
