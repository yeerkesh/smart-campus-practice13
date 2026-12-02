// explainUi.js — presentation only: renders the explanation block. No rules.
export function renderExplanation(el, out) {
  el.textContent = "";
  if (!out) {
    el.hidden = true;
    return;
  }
  el.hidden = false;

  const label = document.createElement("p");
  label.className = "explanation__label";
  // The source label distinguishes generated text from the confirmed status.
  label.textContent =
    out.source === "fallback"
      ? "Generated explanation (fallback)"
      : out.source === "llm"
        ? "Generated explanation (llm)"
        : "Generated explanation (mock)";

  const text = document.createElement("p");
  text.className = "explanation__text";
  text.textContent = out.text;

  el.append(label, text);
}
