export async function extractAttachment(file) {
  if (file.type.startsWith("image/")) {
    return `[Lampiran gambar: ${file.name}. Model yang digunakan saat ini adalah model teks, jadi isi gambar belum dapat dianalisis.]`;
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