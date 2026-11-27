
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage } from "@xenova/transformers";

const CLIP_MODEL_ID = "Xenova/clip-vit-base-patch32";

let processorInstance: ReturnType<typeof AutoProcessor.from_pretrained> | null = null;
let visionModelInstance: ReturnType<typeof CLIPVisionModelWithProjection.from_pretrained> | null = null;

/** Singleton loader — model & processor cuma dimuat sekali per proses server (lazy-loaded). */
function loadClipProcessor() {
  if (!processorInstance) processorInstance = AutoProcessor.from_pretrained(CLIP_MODEL_ID);
  return processorInstance;
}

function loadClipVisionModel() {
  if (!visionModelInstance) {
    visionModelInstance = CLIPVisionModelWithProjection.from_pretrained(CLIP_MODEL_ID, { quantized: true });
  }
  return visionModelInstance;
}

/**
 * Langkah 1 dari algoritma CBIR: ekstraksi fitur visual (feature extraction).
 * Mengubah satu gambar menjadi vektor embedding 512 dimensi memakai CLIP
 * Vision Encoder. `input` boleh berupa URL gambar (string) atau Blob (upload).
 *
 * Sepenuhnya gratis & berjalan lokal di server — tidak memanggil API pihak
 * ketiga mana pun.
 */
export async function computeImageEmbeddingCLIP(input: string | Blob): Promise<number[]> {
  const processor = await loadClipProcessor();
  const visionModel = await loadClipVisionModel();

  const image = typeof input === "string" ? await RawImage.read(input) : await RawImage.fromBlob(input);
  const processedInputs = await processor(image);
  const { image_embeds: imageEmbeds } = await visionModel(processedInputs);

  return Array.from(imageEmbeds.data as Float32Array);
}

/**
 * Langkah 2 dari algoritma CBIR: pengukuran kemiripan (similarity measurement)
 * antara dua vektor embedding memakai Cosine Similarity.
 * Hasil: -1 (berlawanan) s.d. 1 (identik). 0 berarti tidak berkorelasi.
 */
export function cosineSimilarity(vectorA: number[], vectorB: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];
    normA += vectorA[i] * vectorA[i];
    normB += vectorB[i] * vectorB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
