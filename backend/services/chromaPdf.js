import { spawn } from "child_process";

export const addPdfToChroma = (pdfPath, templeId) => {
  return new Promise((resolve, reject) => {
    // Call Python script to handle embeddings
    const py = spawn("python", ["embedPdf.py", pdfPath, templeId]);

    let output = "";
    let error = "";

    py.stdout.on("data", (data) => output += data.toString());
    py.stderr.on("data", (data) => error += data.toString());

    py.on("close", (code) => {
      if (code !== 0) return reject(new Error(error));
      // Expect Python script to print collectionName at the end
      resolve(output.trim());
    });
  });
};

