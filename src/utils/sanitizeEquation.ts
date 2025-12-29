// Ensures the LaTeX string is normalized and safe for rendering
export function sanitizeEquation(input: string = ''): string {
  if (!input) return '';

  // 1️⃣ Convert quadruple or double backslashes to a single one
  let sanitized = input.replace(/\\\\+/g, '\\');

  // 2️⃣ Remove stray spaces before/after braces
  sanitized = sanitized.replace(/\s+([{}])/g, '$1').replace(/([{}])\s+/g, '$1');

   // 3️⃣ NEW: Replace spaced "r i g h t a r r o w" with "->"
  sanitized = sanitized.replace(
    /\\ ?r ?i ?g ?h ?t ?a ?r ?r ?o ?w ?/gi, 
    ' —> '
  );

  // 4️⃣ NEW: Replace spaced "l e f t a r r o w" with "<-"
  sanitized = sanitized.replace(
    /\\ ?l ?e ?f ?t ?a ?r ?r ?o ?w ?/gi, 
    ' <— '
  );

  //5️⃣  Trim any extra whitespace
  return sanitized.trim();


}
