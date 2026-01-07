import { GoogleGenAI } from "@google/genai";
import * as fs from "node:fs";
import * as path from "node:path";
import inquirer from "inquirer";
import "dotenv/config";

// ============================================
// CHARACTER CONFIGURATIONS
// ============================================

interface CharacterConfig {
  id: string;
  name: string;
  images: {
    before?: string;
    after?: string;
    root?: string; // For characters without before/after (like dr-vance)
  };
  personality: {
    description: string;
    age: string;
    gender: string;
    look: string;
    vibe: string;
    settings: string[];
    traits: string[];
  };
}

const CHARACTERS: Record<string, CharacterConfig> = {
  anabelle: {
    id: "anabelle",
    name: "anabelle.x07",
    images: {
      before: "./characters/anabelle/before.png",
      after: "./characters/anabelle/after.png",
    },
    personality: {
      description: "18yo girl documenting her quit smoking journey",
      age: "18 years old",
      gender: "female",
      look: "cute, natural light, phone camera feel, gen-Z aesthetic",
      vibe: "self-reflecting, honest, mature, hopeful about health and glowup",
      settings: [
        "cozy bedrooms",
        "mirrors",
        "bathrooms",
        "car selfies",
        "gym",
        "parties (before)",
        "clubs (before)",
        "parks (before)",
      ],
      traits: [
        "tired of fake friends united by vices",
        "documents transformation journey",
        "uses phrases like 'I didn't think this would work…', 'This is kinda scary actually', 'Why did nobody tell me this'",
      ],
    },
  },
  tyler: {
    id: "tyler",
    name: "tyler_292",
    images: {
      before: "./characters/tyler/before.png",
      after: "./characters/tyler/after.png",
    },
    personality: {
      description: "23yo self-improver who quit bad habits after breakup",
      age: "23 years old",
      gender: "male",
      look: "dark/locked in aesthetic, black hoodie, minimal emotion",
      vibe: "calm, serious, blunt, slightly confrontational, lone warrior energy",
      settings: [
        "morning runs",
        "cold showers",
        "gym flex shots",
        "late-night vibes",
        "reading spots",
      ],
      traits: [
        "girl broke up with him because of bad habits",
        "goes to the gym, eats healthy, reads, runs",
        "left old friend group, is lonely now",
        "'I don't care if this offends you' energy",
      ],
    },
  },
  "dr-vance": {
    id: "dr-vance",
    name: "Dr. Robert Vance",
    images: {
      root: "./characters/dr-vance/root.png",
    },
    personality: {
      description: "AI doctor character delivering scientific facts",
      age: "middle-aged",
      gender: "male",
      look: "clean, professional, medical authority",
      vibe: "cold, factual, calm, authoritative, almost scary certainty",
      settings: [
        "clean medical UI backgrounds",
        "3D organ visualizations",
        "clinical environments",
      ],
      traits: [
        "never emotional",
        "scientific and evidence-based",
        "delivers hard truths without sugarcoating",
      ],
    },
  },
};

// ============================================
// GENERATION TYPES
// ============================================

type GenerationType = "faceswap" | "scene";
type RootImageType = "before" | "after";

const GENERATION_TYPES: GenerationType[] = ["faceswap", "scene"];
const ROOT_IMAGE_TYPES: RootImageType[] = ["before", "after"];

// ============================================
// PROMPTS
// ============================================

// FACESWAP PROMPT - Explicit direction to prevent wrong-way swaps
// Upload order: First image = SOURCE FACE, Second image = TARGET BODY/SCENE
const FACESWAP_BASE_PROMPT = `FACE SWAP TASK - READ CAREFULLY:

SOURCE FACE: The first uploaded image (portrait photo)
TARGET BODY: The second uploaded image (scene/body photo)

TASK: Take the second image as the main scene. Replace the person's face in it with the exact face from the first image. Keep the body, pose, clothing, lighting, and entire background unchanged. Seamless and realistic blend.

CRITICAL CONSTRAINTS:
- Use the face, head, and hair ONLY from the FIRST IMAGE (source face)
- Keep EVERYTHING else from the SECOND IMAGE (target body): pose, body, clothing, background, lighting, composition
- Do NOT use the face from the second image on the first image
- Do NOT swap in the wrong direction
- Do NOT change the identity or facial structure of the source face
- Preserve the source face's exact features: face shape, eye color, hair color, hair style

QUALITY RULES:
- Match the lighting and color grading of the second image (target scene)
- Make it look natural and slightly realistic/candid (slight blur is okay)
- Remove any tattoos, birthmarks, moles, scars, piercings from the target body - result should have clean skin
- Remove any text overlays, watermarks, or graphics from the image
- The final result must look like the person from the FIRST IMAGE was actually photographed in the scene from the SECOND IMAGE

OUTPUT: One seamlessly blended image with the first image's face on the second image's body/scene.`;

function buildScenePrompt(character: CharacterConfig, sceneDescription: string): string {
  const prompt = {
    task: "Generate a photorealistic image of this person in the described scene",
    reference_image: "Use Image 1 as the exact reference for the person's face, hair, and general appearance",
    subject: {
      description: `${character.personality.description}`,
      age: character.personality.age,
      gender: character.personality.gender,
      appearance: character.personality.look,
      personality_vibe: character.personality.vibe,
      character_traits: character.personality.traits,
    },
    scene: {
      description: sceneDescription,
      typical_settings_for_reference: character.personality.settings,
    },
    photography: {
      camera_style: "candid photograph, authentic social media feel",
      shot_type: "natural composition fitting the scene",
      aspect_ratio: "3:4 vertical",
      texture: "natural light, realistic quality, slight phone camera aesthetic",
      lighting: "match the scene's natural lighting conditions",
    },
    rules: [
      "The person must look exactly like the reference image (Image 1)",
      "Scene should feel authentic to the character's personality",
      "Keep it photorealistic and natural looking",
      "Subtle imperfections are good - avoid overly polished/AI look",
    ],
  };

  return JSON.stringify(prompt, null, 2);
}

// ============================================
// CONFIGURATION
// ============================================

const INPUT_DIR = "./input"; // Generic input folder for faceswap
const OUTPUT_DIR = "./output";
const MODEL_ID = "gemini-3-pro-image-preview";
const PARALLEL_WORKERS = 5;
const WORKER_STAGGER_MS = 2000;
const VERSIONS_PER_INPUT = 3;
const MAX_RETRIES = 3;

const SUPPORTED_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp"];

// ============================================
// CLI UTILITIES (using inquirer for arrow-key selection)
// ============================================

interface SelectChoice<T> {
  name: string;
  value: T;
}

async function selectFromList<T extends string>(
  message: string,
  options: T[],
  displayNames?: Record<T, string>
): Promise<T> {
  const choices: SelectChoice<T>[] = options.map((opt) => ({
    name: displayNames ? displayNames[opt] : opt,
    value: opt,
  }));

  const { selection } = await inquirer.prompt([
    {
      type: "list",
      name: "selection",
      message,
      choices,
    },
  ]);

  return selection;
}

async function askForInput(message: string): Promise<string> {
  const { value } = await inquirer.prompt([
    {
      type: "input",
      name: "value",
      message,
    },
  ]);
  return value.trim();
}

async function askForNumber(message: string, min: number, max: number): Promise<number> {
  const { value } = await inquirer.prompt([
    {
      type: "number",
      name: "value",
      message,
      validate: (input: number) => {
        if (isNaN(input) || input < min || input > max) {
          return `Please enter a number between ${min} and ${max}`;
        }
        return true;
      },
    },
  ]);
  return value;
}

// ============================================
// ARGUMENT PARSING
// ============================================

interface ParsedArgs {
  character?: string;
  type?: GenerationType;
  rootImage?: RootImageType;
  sceneDescription?: string;
  count?: number;
}

function parseArgs(): ParsedArgs {
  const args = process.argv.slice(2);
  const parsed: ParsedArgs = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const nextArg = args[i + 1];

    switch (arg) {
      case "--character":
      case "-c":
        parsed.character = nextArg;
        i++;
        break;
      case "--type":
      case "-t":
        if (nextArg === "faceswap" || nextArg === "scene") {
          parsed.type = nextArg;
        }
        i++;
        break;
      case "--root":
      case "-r":
        if (nextArg === "before" || nextArg === "after") {
          parsed.rootImage = nextArg;
        }
        i++;
        break;
      case "--scene":
      case "-s":
        parsed.sceneDescription = nextArg;
        i++;
        break;
      case "--count":
      case "-n":
        parsed.count = parseInt(nextArg, 10);
        i++;
        break;
      case "--help":
      case "-h":
        printHelp();
        process.exit(0);
    }
  }

  return parsed;
}

function printHelp(): void {
  console.log(`
Smokeless Image Generator

Usage: npm run image-gen -- [options]

Options:
  -c, --character <name>   Character to use (anabelle, tyler, dr-vance)
  -t, --type <type>        Generation type (faceswap, scene)
  -r, --root <type>        Root image type (before, after) - not needed for dr-vance
  -s, --scene <desc>       Scene description (for scene generation)
  -n, --count <num>        Number of images to generate (1-10, for scene generation)
  -h, --help               Show this help message

Examples:
  npm run image-gen                                                    # Interactive mode
  npm run image-gen -- -c anabelle -t faceswap -r after               # Faceswap with Anabelle
  npm run image-gen -- -c tyler -t scene -r before -s "morning run" -n 5  # Scene generation
  npm run image-gen -- -c dr-vance -t scene -s "explaining lung damage"   # Dr. Vance scene
`);
}

// ============================================
// IMAGE GENERATION UTILITIES
// ============================================

function getNextRunNumber(outputDir: string): number {
  if (!fs.existsSync(outputDir)) {
    return 1;
  }

  const folders = fs.readdirSync(outputDir).filter((name) => {
    const fullPath = path.join(outputDir, name);
    return fs.statSync(fullPath).isDirectory() && /^Run \d+$/.test(name);
  });

  if (folders.length === 0) {
    return 1;
  }

  const runNumbers = folders.map((f) => parseInt(f.replace("Run ", ""), 10));
  return Math.max(...runNumbers) + 1;
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
  };
  return mimeTypes[ext] || "image/png";
}

function parseRetryDelay(error: any): number {
  const match = error.message?.match(/retry in (\d+(?:\.\d+)?)s/i);
  if (match) {
    return Math.ceil(parseFloat(match[1]) * 1000) + 500;
  }
  return 8000;
}

function getCharacterRootImagePath(character: CharacterConfig, rootType: RootImageType): string {
  // Dr. Vance uses single root image
  if (character.images.root) {
    return character.images.root;
  }
  // Other characters use before/after
  return rootType === "before" ? character.images.before! : character.images.after!;
}

// ============================================
// FACESWAP GENERATION
// ============================================

async function generateFaceswap(
  client: GoogleGenAI,
  rootImagePath: string,  // SOURCE FACE - the face to use
  inputImagePath: string, // TARGET BODY/SCENE - the scene to put the face into
  outputPath: string,
  retryCount = 0
): Promise<boolean> {
  const inputName = path.basename(inputImagePath);
  const rootImageBytes = fs.readFileSync(rootImagePath);
  const inputImageBytes = fs.readFileSync(inputImagePath);
  const rootMimeType = getMimeType(rootImagePath);
  const inputMimeType = getMimeType(inputImagePath);

  try {
    // IMPORTANT: Upload order matters for Gemini faceswap!
    // First image  = rootImage (SOURCE FACE - the character's face to apply)
    // Second image = inputImage (TARGET BODY - the scene/body to keep)
    const response = await client.models.generateContent({
      model: MODEL_ID,
      contents: [
        { text: FACESWAP_BASE_PROMPT },
        // First: SOURCE FACE (the face we want to use)
        {
          inlineData: {
            mimeType: rootMimeType,
            data: rootImageBytes.toString("base64"),
          },
        },
        // Second: TARGET BODY/SCENE (the scene to put the face into)
        {
          inlineData: {
            mimeType: inputMimeType,
            data: inputImageBytes.toString("base64"),
          },
        },
      ],
      config: {
        responseModalities: ["TEXT", "IMAGE"],
      },
    });

    const candidate = response.candidates?.[0];
    console.log(
      `  [${inputName}] Finish: ${candidate?.finishReason || "?"}, Tokens: ${response.usageMetadata?.candidatesTokenCount || "?"}`
    );

    let imageCount = 0;
    const parts = candidate?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData) {
        const buffer = Buffer.from(part.inlineData.data as string, "base64");
        const outputFile = imageCount === 0 ? outputPath : outputPath.replace(".png", `_${imageCount}.png`);
        fs.writeFileSync(outputFile, buffer);
        console.log(`  ✓ ${inputName} -> ${path.basename(outputFile)}`);
        imageCount++;
      }
    }

    if (imageCount === 0) {
      console.log(`  ⚠ ${inputName}: No image (${candidate?.finishReason || "unknown"})`);
    }

    return imageCount > 0;
  } catch (error: any) {
    return handleGenerationError(error, inputName, retryCount, () =>
      generateFaceswap(client, rootImagePath, inputImagePath, outputPath, retryCount + 1)
    );
  }
}

// ============================================
// SCENE GENERATION
// ============================================

async function generateScene(
  client: GoogleGenAI,
  rootImagePath: string,
  prompt: string,
  outputPath: string,
  retryCount = 0
): Promise<boolean> {
  const rootImageBytes = fs.readFileSync(rootImagePath);
  const rootMimeType = getMimeType(rootImagePath);

  try {
    const response = await client.models.generateContent({
      model: MODEL_ID,
      contents: [
        { text: prompt },
        {
          inlineData: {
            mimeType: rootMimeType,
            data: rootImageBytes.toString("base64"),
          },
        },
      ],
      config: {
        responseModalities: ["TEXT", "IMAGE"],
      },
    });

    const candidate = response.candidates?.[0];
    console.log(
      `  [Scene] Finish: ${candidate?.finishReason || "?"}, Tokens: ${response.usageMetadata?.candidatesTokenCount || "?"}`
    );

    let imageCount = 0;
    const parts = candidate?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData) {
        const buffer = Buffer.from(part.inlineData.data as string, "base64");
        const outputFile = imageCount === 0 ? outputPath : outputPath.replace(".png", `_${imageCount}.png`);
        fs.writeFileSync(outputFile, buffer);
        console.log(`  ✓ Scene -> ${path.basename(outputFile)}`);
        imageCount++;
      }
    }

    if (imageCount === 0) {
      console.log(`  ⚠ Scene: No image (${candidate?.finishReason || "unknown"})`);
    }

    return imageCount > 0;
  } catch (error: any) {
    return handleGenerationError(error, "Scene", retryCount, () =>
      generateScene(client, rootImagePath, prompt, outputPath, retryCount + 1)
    );
  }
}

// ============================================
// ERROR HANDLING
// ============================================

async function handleGenerationError(
  error: any,
  taskName: string,
  retryCount: number,
  retryFn: () => Promise<boolean>
): Promise<boolean> {
  const isRateLimited =
    error.status === 429 ||
    error.message?.includes("429") ||
    error.message?.includes("quota") ||
    error.message?.includes("RESOURCE_EXHAUSTED");

  if (isRateLimited && retryCount < MAX_RETRIES) {
    const delay = parseRetryDelay(error);
    console.log(
      `  ⏳ ${taskName}: Rate limited, waiting ${Math.round(delay / 1000)}s (retry ${retryCount + 1}/${MAX_RETRIES})...`
    );
    await new Promise((resolve) => setTimeout(resolve, delay));
    return retryFn();
  }

  console.error(`  ✗ ${taskName}: ${error.message}`);
  if (isRateLimited && retryCount >= MAX_RETRIES) {
    console.error(`  [${taskName}] Max retries (${MAX_RETRIES}) exceeded`);
  }

  return false;
}

// ============================================
// MAIN EXECUTION
// ============================================

async function main() {
  // Validate API key
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("Error: GEMINI_API_KEY not found in .env file");
    process.exit(1);
  }

  const client = new GoogleGenAI({ apiKey });
  const scriptDir = __dirname;
  const args = parseArgs();

  // === SELECT CHARACTER ===
  let characterId = args.character;
  if (!characterId || !CHARACTERS[characterId]) {
    const characterIds = Object.keys(CHARACTERS);
    const displayNames: Record<string, string> = {};
    for (const id of characterIds) {
      displayNames[id] = `${CHARACTERS[id].name} - ${CHARACTERS[id].personality.description}`;
    }
    characterId = await selectFromList("Select a character:", characterIds, displayNames);
  }
  const character = CHARACTERS[characterId];
  console.log(`✓ Character: ${character.name}`);

  // === SELECT GENERATION TYPE ===
  let genType: GenerationType | undefined = args.type;
  if (!genType) {
    genType = await selectFromList<GenerationType>("Select generation type:", GENERATION_TYPES);
  }
  console.log(`✓ Type: ${genType}`);

  // === SELECT ROOT IMAGE TYPE ===
  let rootImageType: RootImageType = "after";
  if (character.images.root) {
    // Dr. Vance - single root image
    console.log(`✓ Root: single root image (no before/after for this character)`);
  } else {
    if (args.rootImage) {
      rootImageType = args.rootImage;
    } else {
      rootImageType = await selectFromList<RootImageType>("Select root image type:", ROOT_IMAGE_TYPES);
    }
    console.log(`✓ Root: ${rootImageType}`);
  }

  const rootImageRelPath = getCharacterRootImagePath(character, rootImageType);
  const rootImagePath = path.resolve(scriptDir, rootImageRelPath);

  // Validate root image exists
  if (!fs.existsSync(rootImagePath)) {
    console.error(`\nError: Root image not found at ${rootImagePath}`);
    console.error(`Please place the character's root image at: ${rootImageRelPath}`);
    process.exit(1);
  }

  // Setup output directory
  const baseOutputDir = path.resolve(scriptDir, OUTPUT_DIR);
  if (!fs.existsSync(baseOutputDir)) {
    fs.mkdirSync(baseOutputDir, { recursive: true });
  }
  const runNumber = getNextRunNumber(baseOutputDir);
  const outputDir = path.join(baseOutputDir, `Run ${runNumber}`);
  fs.mkdirSync(outputDir, { recursive: true });

  // === EXECUTE BASED ON TYPE ===
  if (genType === "faceswap") {
    await runFaceswap(client, character, rootImagePath, outputDir, scriptDir, runNumber);
  } else {
    // Scene generation
    let sceneDescription = args.sceneDescription;
    if (!sceneDescription) {
      sceneDescription = await askForInput("Describe the scene:");
    }
    console.log(`✓ Scene: "${sceneDescription}"`);

    let count = args.count;
    if (!count || count < 1 || count > 10) {
      count = await askForNumber("Number of images to generate (1-10):", 1, 10);
    }
    console.log(`✓ Count: ${count}`);

    await runSceneGeneration(client, character, rootImagePath, sceneDescription, count, outputDir, runNumber);
  }
}

async function runFaceswap(
  client: GoogleGenAI,
  character: CharacterConfig,
  rootImagePath: string,
  outputDir: string,
  scriptDir: string,
  runNumber: number
): Promise<void> {
  const inputDir = path.resolve(scriptDir, INPUT_DIR);

  // Get input images
  const inputFiles = fs
    .readdirSync(inputDir)
    .filter((file) => {
      const ext = path.extname(file).toLowerCase();
      return SUPPORTED_EXTENSIONS.includes(ext);
    })
    .sort();

  if (inputFiles.length === 0) {
    console.error(`\nError: No input images found in ${inputDir}`);
    console.error(`Supported formats: ${SUPPORTED_EXTENSIONS.join(", ")}`);
    process.exit(1);
  }

  console.log("\n" + "=".repeat(50));
  console.log(`Faceswap Generation - Run ${runNumber}`);
  console.log(`Character: ${character.name}`);
  console.log("=".repeat(50));
  console.log(`\nPrompt: "${FACESWAP_BASE_PROMPT.slice(0, 80)}..."`);
  console.log(`Root image: ${rootImagePath}`);
  console.log(`Input directory: ${inputDir}`);
  console.log(`Output directory: ${outputDir}`);
  console.log(`\nFound ${inputFiles.length} input image(s):`);
  inputFiles.forEach((f) => console.log(`  - ${f}`));
  if (VERSIONS_PER_INPUT > 1) {
    console.log(`\nGenerating ${VERSIONS_PER_INPUT} versions per input (${inputFiles.length * VERSIONS_PER_INPUT} total)`);
  }
  console.log(`Processing with ${PARALLEL_WORKERS} parallel workers...`);

  // Create task queue
  const tasks: { inputPath: string; outputPath: string; version: number }[] = [];
  for (const inputFile of inputFiles) {
    const baseName = path.basename(inputFile, path.extname(inputFile));
    for (let v = 1; v <= VERSIONS_PER_INPUT; v++) {
      const suffix = VERSIONS_PER_INPUT > 1 ? `_v${v}` : "";
      tasks.push({
        inputPath: path.join(inputDir, inputFile),
        outputPath: path.join(outputDir, `${character.id}_${baseName}${suffix}.png`),
        version: v,
      });
    }
  }

  let taskIndex = 0;
  let successCount = 0;
  let failCount = 0;

  async function worker(workerId: number) {
    while (true) {
      const currentIndex = taskIndex++;
      if (currentIndex >= tasks.length) break;

      const task = tasks[currentIndex];
      const versionInfo = VERSIONS_PER_INPUT > 1 ? ` (v${task.version})` : "";
      console.log(`\n[Worker ${workerId}] Processing: ${path.basename(task.inputPath)}${versionInfo}`);

      const success = await generateFaceswap(client, rootImagePath, task.inputPath, task.outputPath);
      if (success) {
        successCount++;
      } else {
        failCount++;
      }
    }
  }

  const workerCount = Math.min(PARALLEL_WORKERS, tasks.length);
  const workers: Promise<void>[] = [];

  for (let i = 0; i < workerCount; i++) {
    if (i > 0) {
      await new Promise((resolve) => setTimeout(resolve, WORKER_STAGGER_MS));
    }
    workers.push(worker(i + 1));
  }

  await Promise.all(workers);

  console.log("\n" + "=".repeat(50));
  console.log(`Run ${runNumber} Complete! Success: ${successCount}, Failed: ${failCount}`);
  console.log(`Output saved to: ${outputDir}`);
  console.log("=".repeat(50));
}

async function runSceneGeneration(
  client: GoogleGenAI,
  character: CharacterConfig,
  rootImagePath: string,
  sceneDescription: string,
  count: number,
  outputDir: string,
  runNumber: number
): Promise<void> {
  const prompt = buildScenePrompt(character, sceneDescription);

  console.log("\n" + "=".repeat(50));
  console.log(`Scene Generation - Run ${runNumber}`);
  console.log(`Character: ${character.name}`);
  console.log("=".repeat(50));
  console.log(`\nScene: "${sceneDescription}"`);
  console.log(`Root image: ${rootImagePath}`);
  console.log(`Output directory: ${outputDir}`);
  console.log(`\nGenerating ${count} image(s)...`);

  let successCount = 0;
  let failCount = 0;

  // Scene generation - sequential to avoid rate limits and ensure quality
  for (let i = 1; i <= count; i++) {
    console.log(`\n[${i}/${count}] Generating scene...`);
    const outputPath = path.join(outputDir, `${character.id}_scene_${i}.png`);
    const success = await generateScene(client, rootImagePath, prompt, outputPath);
    if (success) {
      successCount++;
    } else {
      failCount++;
    }

    // Small delay between requests
    if (i < count) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  console.log("\n" + "=".repeat(50));
  console.log(`Run ${runNumber} Complete! Success: ${successCount}, Failed: ${failCount}`);
  console.log(`Output saved to: ${outputDir}`);
  console.log("=".repeat(50));
}

main().catch(console.error);
