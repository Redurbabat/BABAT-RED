/* Fertige Cloud-Anbieter: Basis-URL + gutes Standardmodell vorausgefüllt,
   Nutzer trägt nur den Schlüssel ein. Alle sind OpenAI-kompatibel. */
type CloudPreset = { id: string; label: string; url: string; model: string; keyUrl: string; hinweis: string };
export const CLOUD_PRESETS: CloudPreset[] = [
  { id: "groq", label: "Groq — kostenlos & schnell (empfohlen)", url: "https://api.groq.com/openai/v1", model: "llama-3.3-70b-versatile", keyUrl: "https://console.groq.com/keys", hinweis: "Kostenloses Konto, sehr schnell, funktioniert zuverlässig direkt im Browser." },
  { id: "openrouter", label: "OpenRouter — viele Modelle", url: "https://openrouter.ai/api/v1", model: "deepseek/deepseek-chat", keyUrl: "https://openrouter.ai/keys", hinweis: "Gratis-Modelle mit Endung „:free\", sonst sehr günstig. Browser-freundlich." },
  { id: "deepseek", label: "DeepSeek — sehr günstig", url: "https://api.deepseek.com", model: "deepseek-chat", keyUrl: "https://platform.deepseek.com/api_keys", hinweis: "Sehr günstig, eigenes Konto nötig." },
  { id: "mistral", label: "Mistral — europäisch", url: "https://api.mistral.ai/v1", model: "mistral-large-latest", keyUrl: "https://console.mistral.ai/api-keys", hinweis: "EU-Anbieter, OpenAI-kompatibel, Gratis-Kontingent." },
  { id: "nvidia", label: "NVIDIA NIM — großer Katalog", url: "https://integrate.api.nvidia.com/v1", model: "meta/llama-3.3-70b-instruct", keyUrl: "https://build.nvidia.com", hinweis: "Viele Modelle, kostenloses Kontingent. Falls CORS blockt, nimm Groq/OpenRouter." },
  { id: "chatllm", label: "ChatLLM (Abacus) — RouteLLM", url: "https://routellm.abacus.ai/v1", model: "route-llm", keyUrl: "https://apps.abacus.ai", hinweis: "Abacus.AI ChatLLM. Falls der Browser die Anfrage blockiert (CORS), nimm stattdessen Groq." },
  { id: "custom", label: "Andere / manuell eintragen", url: "", model: "", keyUrl: "", hinweis: "Beliebiger OpenAI-kompatibler Dienst (LM Studio, Together, Fireworks …)." },
];
