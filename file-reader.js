export async function extractAttachment(file) {
  if (file.type.startsWith("image/")) {
    const { createWorker } = await import("https://esm.sh/tesseract.js@5.1.1");
    const worker = await createWorker("eng+ind");
    try {
      const result = await worker.recognize(file);
      const text = result.data.text.trim();
      return text
        ? `[Teks yang terbaca dari gambar ${file.name}]\n${text.slice(0, 16000)}`
        : `[Gambar ${file.name} berhasil diproses, tetapi tidak ditemukan teks yang terbaca. Model ini belum melakukan pemahaman visual objek pada foto.]`;
    } finally {
      await worker.terminate();
    }
  }

  const ext = file.name.split(".").pop().toLowerCase();

  if (["txt", "md", "csv", "json"].includes(ext)) {
    return (await file.text()).slice(0, 24000);
  }

  if (ext === "pdf") {
    const pdfjs = await import("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs";
    const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    let text = "";
    for (let pageNo = 1; pageNo <= Math.min(pdf.numPages, 30); pageNo++) {
      const page = await pdf.getPage(pageNo);
      const content = await page.getTextContent();
      text += content.items.map(item => item.str).join(" ") + "\n";
    }
    return text.slice(0, 24000);
  }

  if (ext === "docx") {
    const mammoth = await import("https://esm.sh/mammoth@1.8.0");
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return result.value.slice(0, 24000);
  }

  return `[Format file ${file.name} belum didukung.]`;
}