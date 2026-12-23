/**
 * Simulates an XSS payload landing in an HTML sink.
 * Nothing is executed: we only recognise the classic
 * "alert(document.cookie)" payloads inside an event handler or <script>.
 */
export function isCookieAlertPayload(input: string): boolean {
  return /(onerror|onload|onmouseover)\s*=\s*["']?\s*alert\(\s*document\.cookie\s*\)/i.test(input) ||
    /<script[^>]*>[\s\S]*alert\(\s*document\.cookie\s*\)/i.test(input);
}

/** Cookie string the simulated browser would expose (contains the flag). */
export const SIM_COOKIE = 'session=eyJ1aWQiOjJ9.9f3a2c; flag=FLAG{xss_cookie_leaked}';
