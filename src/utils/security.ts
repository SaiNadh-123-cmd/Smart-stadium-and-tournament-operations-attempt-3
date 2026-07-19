const HTML_ESCAPE_MAP: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
  "/": "&#x2F;",
  "`": "&#96;",
};

const DANGEROUS_PATTERNS: readonly RegExp[] = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /javascript:/gi,
  /on\w+\s*=\s*["'][^"']*["']/gi,
  /data:text\/html/gi,
  /vbscript:/gi,
  /expression\s*\(/gi,
  /<iframe\b/gi,
  /<object\b/gi,
  /<embed\b/gi,
  /<form\b/gi,
];

export function sanitizeHtml(input: string): string {
  return input.replace(/[&<>"'`/]/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

export function sanitizeInput(input: string): string {
  let clean = input;
  for (const pattern of DANGEROUS_PATTERNS) {
    clean = clean.replace(pattern, "");
  }
  return sanitizeHtml(clean).trim();
}

export function validateTextInput(
  value: string,
  options: Readonly<{ maxLength?: number; minLength?: number; pattern?: RegExp; fieldName?: string }> = {}
): { readonly valid: boolean; readonly error: string | null } {
  const { maxLength = 500, minLength = 1, pattern, fieldName = "Input" } = options;
  const trimmed = value.trim();

  if (trimmed.length < minLength) {
    return { valid: false, error: `${fieldName} must be at least ${minLength} characters` };
  }
  if (trimmed.length > maxLength) {
    return { valid: false, error: `${fieldName} must be no more than ${maxLength} characters` };
  }
  if (pattern && !pattern.test(trimmed)) {
    return { valid: false, error: `${fieldName} contains invalid characters` };
  }

  const hasDangerous = DANGEROUS_PATTERNS.some((p) => p.test(trimmed));
  if (hasDangerous) {
    return { valid: false, error: `${fieldName} contains disallowed content` };
  }

  return { valid: true, error: null };
}

export function sanitizeEmail(email: string): string {
  return email.toLowerCase().replace(/[^a-z0-9@._-]/g, "").trim();
}

const SAFE_URL_PATTERN = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w\-._~:/?#[\]@!$&'()*+,;=%]*)?$/;

export function isSafeUrl(url: string): boolean {
  if (url.startsWith("javascript:") || url.startsWith("data:") || url.startsWith("vbscript:")) {
    return false;
  }
  return SAFE_URL_PATTERN.test(url);
}

export function generateNonce(): string {
  const array = new Uint8Array(16);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(array);
  } else {
    for (let i = 0; i < 16; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
