import fs from "fs";
import pdfParse from "pdf-parse";

/**
 * Split text into chunks with approximate max length, respecting sentence boundaries.
 * If a sentence itself is longer than maxChunkSize, it will be split.
 *
 * @param {string} text - The text to split
 * @param {number} maxChunkSize - Maximum characters per chunk
 * @returns {string[]} - Array of text chunks
 */
function splitTextIntoChunks(text, maxChunkSize = 1000) {
  // Match sentences including punctuation OR fallback split by spaces
  const sentences = text.match(/[^\.!\?]+[\.!\?]+/g) || text.split(" ");

  const chunks = [];
  let currentChunk = "";

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxChunkSize) {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = "";
      }

      // ✅ Handle extra-long sentences by slicing them
      if (sentence.length > maxChunkSize) {
        for (let i = 0; i < sentence.length; i += maxChunkSize) {
          chunks.push(sentence.slice(i, i + maxChunkSize).trim());
        }
      } else {
        currentChunk = sentence;
      }
    } else {
      currentChunk += sentence;
    }
  }

  if (currentChunk) chunks.push(currentChunk.trim());
  return chunks.filter(Boolean);
}

/**
 * Process a PDF file and split its text into chunks
 *
 * @param {string} pdfPath - Path to PDF file
 * @param {number} chunkSize - Approx max size of each chunk (default 1000 chars)
 * @returns {Promise<string[]>} - Array of text chunks
 */
export async function processPdfChunks(pdfPath, chunkSize = 1000) {
  if (!fs.existsSync(pdfPath)) {
    throw new Error(`❌ PDF file not found: ${pdfPath}`);
  }

  const dataBuffer = fs.readFileSync(pdfPath);
  const pdfData = await pdfParse(dataBuffer);

  // ✅ Normalize whitespace & remove artifacts
  const text = pdfData.text
    .replace(/\s+/g, " ") // collapse multiple spaces
    .replace(/-\s+/g, "") // fix hyphenated words split by line breaks
    .replace(/\n+/g, " ") // remove extra line breaks
    .trim();

  return splitTextIntoChunks(text, chunkSize);
}
