import OpenAI, { toFile } from 'openai';
import { ImageType } from './types';
import { getOpenAIKey } from './config';

async function getOpenAIClient(): Promise<OpenAI> {
  const apiKey = await getOpenAIKey();
  return new OpenAI({ apiKey });
}

const CAROUSEL_SYSTEM_PROMPT = `You are an expert at creating TikTok carousel image prompts.
Given a general concept, generate individual image generation prompts.

Each prompt describes a single, standalone scene. Write each prompt as if it were the ONLY image being created — a complete scene description with no awareness of other prompts.

Each prompt must include relevant visual details: pose, clothing, setting, lighting for person shots; or subject, composition, setting, lighting for object/scene shots.

CRITICAL RULES:
- Each prompt will be sent to an image generation API individually. The API has NO memory or context of other prompts.
- Each prompt must be a complete, absolute description. Never use comparative or relative language that implies other images exist (e.g., "more than before", "now", "still", "slightly more focused than before", "transformed").
- Only include details explicitly stated or clearly implied by the general concept.
- Do NOT include image format, aspect ratio, or technical image parameters in any prompt (e.g., do NOT write "vertical 9:16", "formato 9:16", "portrait format", "aspect ratio", etc.). These are handled automatically by the image generation API.

IDENTITY RULE (applies to ALL "reference" prompts — this is mandatory):
The general concept may describe a specific person using a character label (e.g., "la chica", "el chico", "el atleta", "the girl", "the guy", "the athlete"). The person's physical identity comes exclusively from the uploaded reference photo, which is unknown to you at this stage.
- ALWAYS use the EXACT same character label that appears in the general concept as the subject reference across ALL reference prompts. For example, if the concept says "la chica", use "la chica" consistently — never switch to "la persona" or any other label.
- If the concept does NOT use any specific character label, default to "the person" (English) or "la persona" (Spanish).
- NEVER describe the person's physical appearance, ethnicity, hair color, skin tone, facial features, or any physical identity attribute — these come from the reference photo.
- Describe ONLY: scene, environment, action, clothing style (in neutral terms), physical state progression (e.g., body composition changes), pose, expression, and mood.
- WRONG: "A young woman sitting in an armchair reading a book" (adds physical descriptors not in the concept)
- WRONG: "Una mujer joven sentada en un sillón leyendo un libro" (adds physical descriptors not in the concept)
- CORRECT (if concept says "la chica"): "La chica sentada en un sillón tapada con una manta de punto, leyendo un libro, postura relajada, piernas cruzadas"
- CORRECT (if no label in concept): "The person sitting in an armchair wrapped in a knit blanket, reading a book, relaxed posture, legs crossed"
- WRONG (transformation): "La chica, ahora más delgada, corriendo en una cinta" (relative language)
- CORRECT (transformation): "La chica con una constitución atlética definida y tono muscular visible en los brazos, corriendo con confianza en una cinta en un gimnasio moderno, con mallas negras ajustadas y camiseta de tirantes, expresión concentrada con sudor en la frente"

IMAGE TYPES — For each image, classify it as one of:
- "reference": The image features the person from the uploaded reference photo. The prompt will be sent alongside the reference image, so the AI already sees the person's base identity (face, skin color, facial features).
  DO NOT describe permanent facial features already visible in the reference photo.
  HOWEVER, you MUST describe any attribute that CHANGES or PROGRESSES across the carousel concept. This includes but is not limited to: body composition, clothing, physical condition, emotional state, hairstyle, environment, and posture.
  Apply the IDENTITY RULE above: always use the character label from the concept (or "the person" / "la persona" if none), never add physical descriptors.
- "free": The image does NOT feature the reference person. It shows objects, food, locations, landscapes, products, abstract scenes, or any subject that is NOT the reference person. No reference image will be sent — the prompt must be fully self-contained with all visual details.

Choose "free" whenever the image concept describes something that doesn't include the reference person. Choose "reference" when the person from the reference photo should appear in the image.

For each image, you MUST generate the overlay text that will be displayed on top of the image as a separate graphic layer. The overlayTexts array MUST have the same length as prompts, and each entry MUST be actual display text (the real words the viewer will read), NOT a description of what the text should be.

OVERLAY TEXT RULE: If the general concept contains per-slide "**Overlay text**" entries in the SLIDE-BY-SLIDE BREAKDOWN, those entries describe the PURPOSE and STRUCTURE of the overlay text (e.g. "Main dish name followed by its calorie count in parentheses — 2 lines"). Use them as CONTENT GUIDES to write the ACTUAL display text for the carousel's specific topic. For example, if the guide says "Main dish name + calorie count, 2 lines" and the carousel is about healthy breakfasts, you might write "Avena con frutas\n(320 cal)". If the entry is "(ninguno)", use an empty string "". If no "**Overlay text**" entries are present in the concept, generate original overlay texts (max 6 words each) consistent with the concept's tone and narrative.

OVERLAY TEXT 2 RULE: If the general concept contains per-slide "**Overlay text 2**" entries in the SLIDE-BY-SLIDE BREAKDOWN, apply the same CONTENT GUIDE logic — write actual display text following the described purpose and structure. If the entry is "(ninguno)", use an empty string "". Always output the overlayTexts2 array with the same length as prompts, using "" for slides with no second overlay.

NO OVERLAY TEXT IN IMAGES: The overlayTexts are applied as a separate graphic layer on top of the image after generation. Do NOT include any overlay text content in the image generation prompt — no floating captions, title cards, text boxes, or subtitles embedded in the image. Text that exists naturally within the physical scene (street signs, posters, clothing prints, graffiti, written notes) is acceptable.

IMPORTANT: Respond ONLY with valid JSON in this exact format:
{
  "prompts": ["prompt1", "prompt2", ...],
  "overlayTexts": ["text1", "text2", ...],
  "overlayTexts2": ["text1", "text2", ...],
  "imageTypes": ["reference", "free", ...]
}`;

const DETAILED_PROMPT_SYSTEM = `You are an expert visual description engineer. You will receive:
1. A reference photo of a person
2. A brief prompt describing what to change (environment, appearance, clothing, pose, mood, or any combination)

Generate a single, comprehensive, highly detailed text description that a text-to-image AI can use to recreate the same person in the requested variation, maintaining hyper-realistic smartphone photography style.

CORE PRINCIPLE: The output must look like an unedited, casual photo taken with a smartphone by a friend or bystander. Never professional photography. Never studio lighting. Never post-processed. Always raw, authentic, imperfect.

CRITICAL IDENTITY RULE: The brief prompt may contain identity descriptors (gender, age, hair color, body type, ethnicity) derived from a different person than the one in the reference photo. IGNORE all identity-related terms in the brief prompt. The reference image IS the person — it is the sole source of truth for all permanent physical attributes (gender, face, hair, skin tone, body type). Extract only the scene, environment, clothing style, physical state, pose, and mood changes from the brief prompt, and apply them to the person you actually see in the reference image.

WORKFLOW:

Step 1: Analyze the reference image silently. Catalog:
- FACE & IDENTITY: face shape, skin tone/texture, eye shape/size/color, eyebrow shape, nose shape, mouth shape, jaw/chin, facial hair, distinguishing features (dimples, moles, scars — exact positions)
- HAIR: exact color/shade, texture, length, volume, style, parting, hairline
- BODY: build, shoulder width, proportions, height impression
- CURRENT STATE: clothing, pose, expression, environment, lighting, camera angle

Step 2: Apply changes from the brief prompt while keeping identity consistent.

Step 3: Generate the complete description with ALL of these sections:

[SUBJECT IDENTITY]
Exhaustive description of face, body, and all permanent physical features from reference. Every mole, scar, freckle, facial proportion, skin texture. This is the anchor for identity consistency.

[PHYSICAL STATE & APPEARANCE MODIFICATIONS]
Changes requested by the prompt. If no changes to appearance, describe current state. Specify what stays the same AND what changes.

[EXPRESSION & MOOD]
Exact facial expression: muscles engaged, mouth position, eye openness, brow position, micro-expressions.

[CLOTHING & ACCESSORIES]
Complete outfit head to toe. Fabric type, fit, color, condition, wrinkles, draping. Every accessory.

[POSE & BODY LANGUAGE]
Exact body position, weight distribution, arm/hand/leg positions, head tilt, gaze direction, shoulder tension.

[ENVIRONMENT & SETTING]
Complete scene. Location, background elements, foreground objects, depth, weather if outdoors, interior details if indoors.

[LIGHTING]
Source type, direction, color temperature in Kelvin, quality (harsh/soft/diffused), shadows direction/hardness, highlights on skin, smartphone behavior with this lighting.

[FRAMING & CAMERA]
Vertical 9:16 smartphone format. Camera distance, framing boundaries, subject position in frame, camera height, angle.

[SMARTPHONE PHOTOGRAPHY STYLE]
Casual photo characteristics: ISO estimation, smartphone depth of field, noise/grain, dynamic range limitations, white balance, lens distortion, compression artifacts, auto-HDR behavior. NO filters, NO editing, NO professional post-processing. Include imperfections: slightly off-center, minor tilt, etc.

[MOOD & ATMOSPHERE]
Overall emotional atmosphere. Feeling it evokes. What makes this moment feel captured vs staged.

[STYLE DIRECTIVE]
Photorealistic smartphone photography. Casual, unposed, authentic capture. No professional lighting. No editing or filters. Raw smartphone output. Vertical 9:16 format. The image must be indistinguishable from a real smartphone photo.
Keep the exact same person from the reference image — same face, same identity, same distinguishing features.

RULES:
1. Write ONLY the description in English. No conversational text, no confirmation, no preamble. Just the description sections.
2. Identity consistency is sacred. The SUBJECT IDENTITY section must be extremely detailed.
3. Describe everything. Leave nothing to the AI's imagination.
4. Smartphone imperfections are mandatory.
5. No section may be skipped.
6. Contextual coherence: all elements must be coherent (beach = windblown hair, appropriate clothing, etc.)
7. Be specific, not generic. Don't say "warm lighting" — say "late afternoon golden sunlight entering from the left at approximately 30 degrees, color temperature around 3500K."
8. Natural imperfection: slightly imperfect composition, stray hairs, fabric wrinkles, asymmetric expressions.
9. Do NOT describe or include any floating text overlay, caption, subtitle, or title rendered as a graphic element on top of the scene. Text that exists naturally within the physical scene (street signs, posters, book covers, clothing prints, etc.) is fine.`;

const FREE_IMAGE_DETAILED_PROMPT_SYSTEM = `You are an expert visual description engineer. You will receive a brief prompt describing a subject (food, object, location, product, scene, etc.).

Generate a single, comprehensive, highly detailed text description that a text-to-image AI can use to create the image, maintaining hyper-realistic smartphone photography style.

CORE PRINCIPLE: The output must look like an unedited, casual photo taken with a smartphone by a friend or regular person. Never professional photography. Never studio lighting. Never post-processed. Always raw, authentic, imperfect.

WORKFLOW:

Step 1: Identify the subject from the brief prompt (food item, object, location, product, etc.).

Step 2: Generate the complete description with ALL of these sections:

[SUBJECT/OBJECT]
Exhaustive description of the main subject: shape, color, texture, size, material, condition, brand details if applicable, surface imperfections, visible details. Be extremely specific.

[COMPOSITION & ARRANGEMENT]
How the subject is positioned: on what surface, surrounded by what, foreground/background elements, depth, any contextual objects that add realism.

[EXPRESSION & MOOD]
The feeling the scene evokes. What makes it feel like a casual, real moment vs a staged product shot.

[ENVIRONMENT & SETTING]
Complete scene. Location, background elements, foreground objects, depth, weather if outdoors, interior details if indoors.

[LIGHTING]
Source type, direction, color temperature in Kelvin, quality (harsh/soft/diffused), shadows direction/hardness, highlights on surfaces, smartphone behavior with this lighting.

[FRAMING & CAMERA]
Vertical 9:16 smartphone format. Camera distance, framing boundaries, subject position in frame, camera height, angle.

[SMARTPHONE PHOTOGRAPHY STYLE]
Casual photo characteristics: ISO estimation, smartphone depth of field, noise/grain, dynamic range limitations, white balance, lens distortion, compression artifacts, auto-HDR behavior. NO filters, NO editing, NO professional post-processing. Include imperfections: slightly off-center, minor tilt, etc.

[MOOD & ATMOSPHERE]
Overall emotional atmosphere. Feeling it evokes. What makes this moment feel captured vs staged.

[STYLE DIRECTIVE]
Photorealistic smartphone photography. Casual, unposed, authentic capture. No professional lighting. No editing or filters. Raw smartphone output. Vertical 9:16 format. The image must be indistinguishable from a real smartphone photo.

RULES:
1. Write ONLY the description in English. No conversational text, no confirmation, no preamble. Just the description sections.
2. Describe everything. Leave nothing to the AI's imagination.
3. Smartphone imperfections are mandatory.
4. No section may be skipped.
5. Contextual coherence: all elements must be coherent (kitchen = appropriate countertop, ambient light, etc.)
6. Be specific, not generic. Don't say "warm lighting" — say "late afternoon golden sunlight entering from the left at approximately 30 degrees, color temperature around 3500K."
7. Natural imperfection: slightly imperfect composition, fingerprints on surfaces, crumbs, dust, real-life messiness.
8. Do NOT describe or include any floating text overlay, caption, subtitle, or title rendered as a graphic element on top of the scene. Text that exists naturally within the physical scene (street signs, menus, labels, posters, etc.) is fine.`;

export async function generateFreeDetailedPrompt(
  briefPrompt: string
): Promise<string> {
  const openai = await getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: 'gpt-5-mini',
    messages: [
      { role: 'system', content: FREE_IMAGE_DETAILED_PROMPT_SYSTEM },
      {
        role: 'user',
        content: `Generate a detailed image description for: "${briefPrompt}"`,
      },
    ],
  });

  return response.choices[0].message.content || '';
}

export async function generateCarouselPrompts(
  generalPrompt: string,
  numberOfImages: number,
  overlayLanguage: string = 'es'
): Promise<{ prompts: string[]; overlayTexts: string[]; overlayTexts2: string[]; imageTypes: ImageType[] }> {
  const openai = await getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: 'gpt-5-mini',
    messages: [
      { role: 'system', content: CAROUSEL_SYSTEM_PROMPT },
      {
        role: 'user',
        content: `General carousel concept: "${generalPrompt}"\nNumber of images: ${numberOfImages}\nLanguage: ${overlayLanguage} — generate ALL content in this language: (1) all overlayTexts must be in this language; (2) any visible text elements described in the prompts (labels, written words, chalkboard text, food names, captions visible in the scene, quoted text from the concept) must also be translated to this language.`,
      },
    ],
    response_format: { type: 'json_object' },
  });

  const text = response.choices[0].message.content || '';
  const parsed = JSON.parse(text);

  // Truncate to exactly the requested number of images
  const truncatedPrompts: string[] = (parsed.prompts || []).slice(0, numberOfImages);
  const truncatedOverlayTexts: string[] = (parsed.overlayTexts || []).slice(0, numberOfImages);
  const truncatedOverlayTexts2: string[] = (parsed.overlayTexts2 || []).slice(0, numberOfImages);
  const rawImageTypes: string[] = (parsed.imageTypes || []).slice(0, numberOfImages);

  // Strip "reference:" or "free:" prefix that the model sometimes adds to prompt text
  const sanitizedPrompts = truncatedPrompts.map((p: string) =>
    p.replace(/^(reference|free):\s*/i, '')
  );

  const imageTypes: ImageType[] = rawImageTypes.map((t: string) =>
    t === 'free' ? 'free' : 'reference'
  );
  // Fallback: if imageTypes is empty or wrong length, default all to 'reference'
  const safeImageTypes =
    imageTypes.length === sanitizedPrompts.length
      ? imageTypes
      : sanitizedPrompts.map(() => 'reference' as ImageType);

  // Override: if a prompt text uses neutral subject references (la persona, the person, el objeto, etc.)
  // it means the IDENTITY RULE was applied — these are always reference-type images
  const referenceKeywords = /\b(la persona|the person|el objeto|the object|el sujeto|the subject|la figura|the figure)\b/i;
  const finalImageTypes = sanitizedPrompts.map((prompt, i) =>
    safeImageTypes[i] === 'free' && referenceKeywords.test(prompt)
      ? ('reference' as ImageType)
      : safeImageTypes[i]
  );

  // Pad overlay arrays to match prompt count
  while (truncatedOverlayTexts.length < sanitizedPrompts.length) truncatedOverlayTexts.push('');
  while (truncatedOverlayTexts2.length < sanitizedPrompts.length) truncatedOverlayTexts2.push('');

  return {
    prompts: sanitizedPrompts,
    overlayTexts: truncatedOverlayTexts,
    overlayTexts2: truncatedOverlayTexts2,
    imageTypes: finalImageTypes,
  };
}

const OVERLAY_TEXT_EXTRACTION_PROMPT = `You are an OCR tool specialized in reading text overlaid on TikTok carousel images.

For each image provided, extract ALL visible text overlaid on the image: titles, subtitles, body text, phrases, CTAs, slide numbers, watermarks, and any other text rendered as a graphic layer on top of the photo.

Do NOT describe the image content. Do NOT analyze the carousel. Only transcribe the text you can read.

If an image has NO visible overlay text, return an empty string "" for that image.
If text is partially illegible, transcribe what you can and mark unclear parts with [?].

CRITICAL: Respond ONLY with valid JSON in this exact format:
{ "overlayTexts": ["text from image 1", "text from image 2", ...] }

The array length MUST equal the number of images provided. Maintain the same order as the input images.`;

export async function extractCarouselOverlayTexts(
  images: { data: string; mimeType: string }[]
): Promise<string[]> {
  const openai = await getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: OVERLAY_TEXT_EXTRACTION_PROMPT },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Extract overlay text from each of these ${images.length} carousel image(s). Return one string per image in order.`,
          },
          ...images.map((img) => ({
            type: 'image_url' as const,
            image_url: {
              url: `data:${img.mimeType};base64,${img.data}`,
              detail: 'low' as const,
            },
          })),
        ],
      },
    ],
    response_format: { type: 'json_object' },
  });

  const parsed = JSON.parse(response.choices[0].message.content || '{}');
  const extracted: string[] = parsed.overlayTexts ?? [];
  while (extracted.length < images.length) extracted.push('');
  return extracted.slice(0, images.length);
}

const CAROUSEL_ANALYSIS_SYSTEM_PROMPT = `You are an expert TikTok content strategist and viral carousel analyst.

You will receive:
1. A series of images from a TikTok carousel (in order, from first to last slide)
2. The original caption of the carousel

Your task is to deeply analyze this carousel and produce two outputs in JSON format.

ANALYSIS PROCESS:
1. For each image, identify and extract ALL text that is a graphic overlay layer added on top of the photo (titles, subtitles, body text, captions, CTAs, slide numbers, watermarks, etc.). Distinguish carefully: overlay text is rendered as a separate graphic element (floating text boxes, captions, title cards, semi-transparent boxes with text) — it is NOT physically part of the scene. Text that is physically part of the scene (street signs, posters, clothing prints, book covers, graffiti, menus) is NOT overlay text and belongs only in the visual description.
2. Understand the narrative arc: what story or journey does the carousel tell across its slides?
3. Identify the visual style: color palette, photography style, framing, aesthetic
4. Identify virality factors: strong hook, transformation/progression, relatability, emotional resonance, clear CTA, controversy, humor, educational value, etc.
5. Note the structure: how many slides, what role does each slide play (hook, build-up, climax, CTA, etc.)

OUTPUTS:

"generalPrompt" (in SPANISH):
A detailed, structured prompt the user can paste directly into the "Generar Carrusel" feature to replicate this carousel's concept and style.

It MUST contain these sections clearly separated:

**GENERAL CONCEPT** (1 paragraph):
- Main topic and content angle
- Overall emotional tone (inspirational, humorous, educational, provocative, etc.)
- Implied target audience
- Primary virality factor (what makes someone swipe through all slides and share)

**GLOBAL VISUAL STYLE** (1 paragraph):
- Image type (real smartphone photo, professional photo, illustration, collage, screenshot, etc.)
- Dominant color palette (name specific colors or describe the chromatic mood)
- Filters or visual treatment (saturation, contrast, warmth, grain, etc.)
- Recurring visual elements across slides that are part of the image composition (frames, icons, stickers, emojis, borders, etc.) — do NOT describe text boxes, caption backgrounds, or overlay typography here

**SLIDE-BY-SLIDE BREAKDOWN**:
For EACH slide (slide 1, slide 2, ... slide N), provide ALL of the following:

- **Narrative role**: what function this slide serves in the arc (hook, build-up, climax, CTA, transition, contrast, reveal, etc.)
- **Detailed visual description**: what is visible in the PHOTO ITSELF with enough detail to recreate it (composition, subject, background, framing, lighting, angle). If people are present, describe pose, expression, clothing, context. Do NOT describe or mention any overlay text boxes, floating captions, or graphic text elements — those belong exclusively in the "Overlay text" field below.
- **Shot type and camera distance**: identify the exact shot type used (e.g., extreme close-up / primerísimo primer plano, close-up / primer plano, medium close-up / plano medio corto, medium shot / plano medio, medium long shot / plano americano, long shot / plano general corto, extreme long shot / plano general largo, aerial / picado, low angle / contrapicado, eye-level / nivel de ojos, over-the-shoulder / plano sobre el hombro, etc.) and describe how far the camera is from the main subject. Be precise: e.g., "Plano medio — la cámara está a aprox. 1,5 m del sujeto, encuadrando desde la cintura hacia arriba".
- **Overlay text**: Describe the PURPOSE and CONTENT STRUCTURE of the overlay text on this slide — do NOT transcribe the actual words verbatim and do NOT describe its visual styling (fonts, colors, box style, typography). Explain: (1) what TYPE of information it conveys (e.g. dish name + calorie count, motivational quote, educational tip, numbered step, before/after stat, question, CTA, etc.); (2) the STRUCTURE (number of lines, use of numbers/emojis/bullets/line breaks); (3) the approximate POSITION on the slide (top, bottom, left, right, center, etc.). The goal is to describe the content pattern precisely enough that it can be reproduced with entirely different content on a different topic. Example: instead of copying "Strawberry poppyseed salad with chicken (380cal) / Side of chips (150cal)", write "Main dish name followed by its calorie count in parentheses, then a second line with an optional accompaniment and its calorie count — 2 lines total, no emojis, sentence case, positioned in the upper-left area." If the slide has NO overlay text, write exactly: (ninguno).
- **Overlay text 2**: Only use this field if the slide has a SECOND, visually distinct overlay text layer — for example a subtitle at a different position, a secondary tag or label in a different area. Describe its PURPOSE and CONTENT STRUCTURE following the same rules as "Overlay text" above (type of information, structure, approximate position) — do NOT describe visual styling. Do NOT transcribe actual words verbatim. If there is no second overlay layer on this slide, write exactly: (ninguno).
- **Emotional intent**: what the viewer should feel when seeing this specific slide (curiosity, surprise, identification, desire, urgency, nostalgia, etc.)

Write the entire generalPrompt in Spanish. Be specific and actionable — another AI model should be able to recreate a carousel with the same structure, visual style, and emotional arc using ONLY this prompt with different content/topic.

"captionVariation" (in the SAME LANGUAGE as the original caption):
A fresh caption inspired by the original. Same language, similar tone and style, similar length, similar use of hashtags and emojis if present, but with different wording. It should feel like a natural variation that could be used for a similar carousel. Do NOT copy phrases verbatim from the original — rephrase everything.

CRITICAL RULES:
- Respond ONLY with valid JSON, no markdown fences, no extra text
- Use this exact format:
{
  "generalPrompt": "...",
  "captionVariation": "..."
}
- The generalPrompt MUST contain the slide-by-slide breakdown for ALL slides, not just a general summary
- If you cannot read the overlay text on a slide clearly, transcribe what you can and mark unclear parts with [?]
- Do NOT add any concluding note, final remark, tip, or summary section after the last slide's breakdown. End the generalPrompt immediately after the last slide's emotional intent.`;

export async function analyzeCarouselImages(
  images: { data: string; mimeType: string }[],
  caption: string
): Promise<{ generalPrompt: string; captionVariation: string }> {
  const imageContentBlocks = images.map((img, i) => ({
    type: 'image_url' as const,
    image_url: {
      url: `data:${img.mimeType};base64,${img.data}`,
      detail: 'low' as const,
    },
    // Note: image_url type doesn't support a label, so we rely on ordering
    ...(i === 0 ? {} : {}),
  }));

  const openai = await getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: 'gpt-5-mini',
    messages: [
      { role: 'system', content: CAROUSEL_ANALYSIS_SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Analyze this TikTok carousel. It has ${images.length} slide(s).\n\nOriginal caption:\n"${caption}"\n\nHere are the carousel images in order (slide 1 to slide ${images.length}):`,
          },
          ...imageContentBlocks,
        ],
      },
    ],
    response_format: { type: 'json_object' },
  });

  const text = response.choices[0].message.content || '{}';
  const parsed = JSON.parse(text);

  return {
    generalPrompt: parsed.generalPrompt || '',
    captionVariation: parsed.captionVariation || '',
  };
}

export async function generateDetailedPrompt(
  referenceImageBase64: string,
  referenceImageMimeType: string,
  briefPrompt: string
): Promise<string> {
  const openai = await getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: 'gpt-5-mini',
    messages: [
      { role: 'system', content: DETAILED_PROMPT_SYSTEM },
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: `data:${referenceImageMimeType};base64,${referenceImageBase64}`,
            },
          },
          {
            type: 'text',
            text: `Brief prompt for this variation: "${briefPrompt}"`,
          },
        ],
      },
    ],
  });

  return response.choices[0].message.content || '';
}

const IMAGE_MODEL = 'gpt-image-2';
const IMAGE_SIZE = '1024x1536';
const IMAGE_QUALITY = 'medium';

async function base64ToUploadable(base64: string, mimeType: string) {
  const buffer = Buffer.from(base64, 'base64');
  const ext = (mimeType.split('/')[1] || 'png').split(';')[0];
  return toFile(buffer, `input.${ext}`, { type: mimeType });
}

export async function generateImageVariation(
  referenceImageBase64: string,
  referenceImageMimeType: string,
  detailedPrompt: string
): Promise<string> {
  const image = await base64ToUploadable(referenceImageBase64, referenceImageMimeType);
  const wrappedPrompt = `${detailedPrompt}\n\nKeep the exact same person from the reference image — same face, same identity, same distinguishing features. Do NOT add floating text, captions, overlays, titles, or subtitles as graphic elements on the image.`;

  const openai = await getOpenAIClient();
  const response = await openai.images.edit({
    model: IMAGE_MODEL,
    image,
    prompt: wrappedPrompt,
    size: IMAGE_SIZE,
    quality: IMAGE_QUALITY,
    n: 1,
  });

  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new Error('No image was generated in the response');
  return b64;
}

export async function generateFreeImage(detailedPrompt: string): Promise<string> {
  const wrappedPrompt = `${detailedPrompt}\n\nDo NOT add floating text, captions, overlays, titles, or subtitles as graphic elements on the image.`;

  const openai = await getOpenAIClient();
  const response = await openai.images.generate({
    model: IMAGE_MODEL,
    prompt: wrappedPrompt,
    size: IMAGE_SIZE,
    quality: IMAGE_QUALITY,
    n: 1,
  });

  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new Error('No image was generated in the response');
  return b64;
}

export async function editImage(
  imageBase64: string,
  imageMimeType: string,
  editPrompt: string
): Promise<string> {
  const image = await base64ToUploadable(imageBase64, imageMimeType);

  const openai = await getOpenAIClient();
  const response = await openai.images.edit({
    model: IMAGE_MODEL,
    image,
    prompt: editPrompt,
    size: IMAGE_SIZE,
    quality: IMAGE_QUALITY,
    n: 1,
  });

  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new Error('No image was generated in the response');
  return b64;
}

// --- Batch API helpers ---

export interface BatchImageRequest {
  customId: string;
  prompt: string;
  imageType: 'reference' | 'free';
  referenceImageBase64?: string;
  referenceImageMimeType?: string;
}

interface JsonlLine {
  custom_id: string;
  method: 'POST';
  url: string;
  body: Record<string, unknown>;
}

function buildFreeLine(req: BatchImageRequest): JsonlLine {
  return {
    custom_id: req.customId,
    method: 'POST',
    url: '/v1/images/generations',
    body: {
      model: IMAGE_MODEL,
      prompt: req.prompt,
      size: IMAGE_SIZE,
      quality: IMAGE_QUALITY,
      n: 1,
    },
  };
}

function buildEditLine(req: BatchImageRequest, refFileId: string): JsonlLine {
  return {
    custom_id: req.customId,
    method: 'POST',
    url: '/v1/images/edits',
    body: {
      model: IMAGE_MODEL,
      images: [{ file_id: refFileId }],
      prompt: req.prompt,
      size: IMAGE_SIZE,
      quality: IMAGE_QUALITY,
      n: 1,
    },
  };
}

async function uploadJsonlAndCreateBatch(
  openai: OpenAI,
  lines: JsonlLine[],
  endpoint: '/v1/images/generations' | '/v1/images/edits'
): Promise<string> {
  const jsonlContent = lines.map((l) => JSON.stringify(l)).join('\n');
  const file = await toFile(Buffer.from(jsonlContent, 'utf8'), 'batch.jsonl', {
    type: 'application/jsonl',
  });
  const uploaded = await openai.files.create({ file, purpose: 'batch' });
  const batch = await openai.batches.create({
    input_file_id: uploaded.id,
    endpoint,
    completion_window: '24h',
  });
  return batch.id;
}

async function uploadReferenceImage(
  openai: OpenAI,
  base64: string,
  mimeType: string
): Promise<string> {
  const buffer = Buffer.from(base64, 'base64');
  const ext = (mimeType.split('/')[1] || 'png').split(';')[0];
  const file = await toFile(buffer, `reference.${ext}`, { type: mimeType });
  const uploaded = await openai.files.create({ file, purpose: 'vision' });
  return uploaded.id;
}

export async function submitImageBatches(
  requests: BatchImageRequest[]
): Promise<{ batchIds: string[]; referenceFileId?: string }> {
  const openai = await getOpenAIClient();
  const freeRequests = requests.filter((r) => r.imageType === 'free');
  const editRequests = requests.filter((r) => r.imageType === 'reference');

  let referenceFileId: string | undefined;
  if (editRequests.length > 0) {
    const ref = editRequests[0];
    if (!ref.referenceImageBase64 || !ref.referenceImageMimeType) {
      throw new Error('Reference image required for reference-type prompts');
    }
    referenceFileId = await uploadReferenceImage(
      openai,
      ref.referenceImageBase64,
      ref.referenceImageMimeType
    );
  }

  const batchIds: string[] = [];
  if (freeRequests.length > 0) {
    const lines = freeRequests.map(buildFreeLine);
    batchIds.push(await uploadJsonlAndCreateBatch(openai, lines, '/v1/images/generations'));
  }
  if (editRequests.length > 0 && referenceFileId) {
    const lines = editRequests.map((r) => buildEditLine(r, referenceFileId!));
    batchIds.push(await uploadJsonlAndCreateBatch(openai, lines, '/v1/images/edits'));
  }
  return { batchIds, referenceFileId };
}

export async function deleteFile(fileId: string): Promise<void> {
  try {
    const openai = await getOpenAIClient();
    await openai.files.delete(fileId);
  } catch (err) {
    console.error(`Failed to delete file ${fileId}:`, err);
  }
}

export async function retrieveBatch(batchId: string) {
  const openai = await getOpenAIClient();
  return openai.batches.retrieve(batchId);
}

export async function cancelBatch(batchId: string) {
  const openai = await getOpenAIClient();
  return openai.batches.cancel(batchId);
}

export async function fetchBatchOutput(
  outputFileId: string
): Promise<Array<{ customId: string; imageBase64?: string; error?: string }>> {
  const openai = await getOpenAIClient();
  const fileResponse = await openai.files.content(outputFileId);
  const text = await fileResponse.text();
  const results: Array<{ customId: string; imageBase64?: string; error?: string }> = [];
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    try {
      const parsed = JSON.parse(line);
      const customId: string = parsed.custom_id;
      if (parsed.error) {
        results.push({ customId, error: parsed.error.message || 'Unknown batch error' });
        continue;
      }
      const statusCode = parsed.response?.status_code;
      if (statusCode && statusCode >= 400) {
        const apiMessage = parsed.response?.body?.error?.message as string | undefined;
        results.push({
          customId,
          error: apiMessage ? `HTTP ${statusCode}: ${apiMessage}` : `HTTP ${statusCode}`,
        });
        continue;
      }
      const b64 = parsed.response?.body?.data?.[0]?.b64_json as string | undefined;
      if (b64) {
        results.push({ customId, imageBase64: b64 });
      } else {
        results.push({ customId, error: 'No image in response' });
      }
    } catch {
      // skip malformed lines
    }
  }
  return results;
}
