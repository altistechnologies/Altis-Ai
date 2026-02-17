/**
 * Extracts clean HTML from the AI response.
 * Strips markdown code fences if present.
 */
export function extractHtml(raw: string): string {
  // Remove ```html ... ``` or ``` ... ``` fences
  const fenceMatch = raw.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }

  // If starts with <!DOCTYPE or <html, return as-is
  const trimmed = raw.trim();
  if (
    trimmed.toLowerCase().startsWith("<!doctype") ||
    trimmed.toLowerCase().startsWith("<html")
  ) {
    return trimmed;
  }

  return trimmed;
}

/**
 * Downloads a string as a file in the browser.
 */
export function downloadFile(content: string, filename: string, mimeType: string = "text/html") {
  const blob = new Blob([content], { type: mimeType });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href     = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copies a string to the clipboard.
 * Returns true on success, false on failure.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity  = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  }
}

/**
 * Validates the user prompt before sending it to the API.
 */
export function validatePrompt(prompt: string): { valid: boolean; error?: string } {
  const trimmed = prompt.trim();

  if (!trimmed) {
    return { valid: false, error: "Please enter a prompt before generating." };
  }

  if (trimmed.length < 10) {
    return { valid: false, error: "Prompt is too short. Please be more descriptive." };
  }

  if (trimmed.length > 1000) {
    return { valid: false, error: "Prompt is too long. Please keep it under 1000 characters." };
  }

  return { valid: true };
}

/**
 * Returns a slug-style filename from a prompt string.
 * e.g. "Create a SaaS page for fitness" → "altis-fitness-landing.html"
 */
export function promptToFilename(prompt: string): string {
  const words = prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4);

  const slug = words.join("-") || "landing-page";
  return `altis-${slug}.html`;
}
