/* ============================================================
 * 🎨 Stil-Presets — Team Comfy. Fertige „Rezepte" auf txt2img:
 * Prompt-Gerüst + Negativ + Format + Sampler-Empfehlung. Reine Daten,
 * bewusst modell-neutral (funktionieren mit SD1.5/SDXL-Checkpoints).
 * {motiv} wird durch die Nutzer-Eingabe ersetzt.
 * ============================================================ */

export interface StilPreset {
  id: string;
  name: string;
  emoji: string;
  prompt: string;          // enthält {motiv}
  negativ: string;
  breite: number;
  hoehe: number;
  steps: number;
  cfg: number;
  hinweis?: string;
}

const NEG_BASIS = "blurry, lowres, bad anatomy, bad hands, watermark, text, jpeg artifacts, worst quality";

export const STIL_PRESETS: StilPreset[] = [
  { id: "portrait", name: "Portrait", emoji: "👤", breite: 832, hoehe: 1216, steps: 28, cfg: 6, prompt: "professional portrait photo of {motiv}, 85mm lens, shallow depth of field, soft studio lighting, detailed skin, sharp focus", negativ: NEG_BASIS + ", deformed face, extra fingers" },
  { id: "anime", name: "Anime", emoji: "🎌", breite: 832, hoehe: 1216, steps: 26, cfg: 7, prompt: "anime illustration of {motiv}, clean lineart, vibrant colors, detailed eyes, dynamic composition, high quality key visual", negativ: NEG_BASIS + ", 3d, photorealistic" },
  { id: "realistisch", name: "Realistisch", emoji: "📷", breite: 1024, hoehe: 1024, steps: 30, cfg: 5.5, prompt: "photorealistic photo of {motiv}, natural lighting, high detail, 50mm, f/2.8, color graded", negativ: NEG_BASIS + ", painting, illustration, cartoon" },
  { id: "produktfoto", name: "Produktfoto", emoji: "📦", breite: 1024, hoehe: 1024, steps: 30, cfg: 6, prompt: "commercial product photo of {motiv}, seamless studio background, softbox lighting, high-end advertising photography, ultra sharp", negativ: NEG_BASIS + ", hands, person, clutter" },
  { id: "werbung", name: "Werbung", emoji: "📣", breite: 1216, hoehe: 832, steps: 30, cfg: 6.5, prompt: "advertising key visual for {motiv}, bold composition, dramatic lighting, premium brand look, space for headline", negativ: NEG_BASIS },
  { id: "thumbnail", name: "YouTube Thumbnail", emoji: "▶️", breite: 1280, hoehe: 720, steps: 26, cfg: 7, prompt: "youtube thumbnail of {motiv}, high contrast, expressive, punchy colors, dramatic rim light, eye-catching composition", negativ: NEG_BASIS },
  { id: "instagram", name: "Instagram Post", emoji: "📸", breite: 1024, hoehe: 1024, steps: 26, cfg: 6, prompt: "aesthetic instagram photo of {motiv}, trendy color grading, natural light, lifestyle photography", negativ: NEG_BASIS },
  { id: "poster", name: "Poster / Film", emoji: "🎞", breite: 832, hoehe: 1216, steps: 32, cfg: 6.5, prompt: "cinematic movie poster of {motiv}, epic composition, dramatic lighting, film grain, theatrical key art", negativ: NEG_BASIS },
  { id: "storyboard", name: "Storyboard", emoji: "🎬", breite: 1216, hoehe: 832, steps: 22, cfg: 6, prompt: "storyboard frame of {motiv}, rough sketch style, monochrome pencil shading, cinematic framing, 16:9", negativ: NEG_BASIS + ", color" },
  { id: "logo", name: "Logo-Konzept", emoji: "🔷", breite: 1024, hoehe: 1024, steps: 28, cfg: 7, prompt: "minimal vector-style logo concept for {motiv}, flat design, simple geometric shapes, centered on plain background", negativ: NEG_BASIS + ", photo, 3d, gradient background", hinweis: "Konzept-Entwurf — echte Vektor-Logos danach im Grafikprogramm nachbauen." },
  { id: "wallpaper", name: "Wallpaper", emoji: "🖥", breite: 1344, hoehe: 768, steps: 30, cfg: 6, prompt: "stunning wallpaper of {motiv}, ultrawide composition, atmospheric depth, rich detail, high dynamic range", negativ: NEG_BASIS },
  { id: "albumcover", name: "Album Cover", emoji: "💿", breite: 1024, hoehe: 1024, steps: 30, cfg: 6.5, prompt: "album cover artwork of {motiv}, iconic composition, bold artistic style, textured, memorable", negativ: NEG_BASIS },
];

export function stilPreset(id: string): StilPreset | undefined {
  return STIL_PRESETS.find((p) => p.id === id);
}

/** {motiv} einsetzen — Fallback: Motiv anhängen, falls Platzhalter fehlt. */
export function presetPrompt(p: StilPreset, motiv: string): string {
  return p.prompt.includes("{motiv}") ? p.prompt.replace("{motiv}", motiv || "…") : `${p.prompt}, ${motiv}`;
}
