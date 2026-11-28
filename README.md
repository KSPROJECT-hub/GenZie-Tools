# Genzie AI — GitHub Pages (Fixed)

Upload every file directly to the repository root. Publish through **Settings → Pages → Deploy from a branch → main → /(root)**.

## Fixes in this build
- Removed service-worker precaching. The previous `Cache.add()` install failure can no longer block app startup.
- Image attachments now run browser OCR (English + Indonesian) before the text is sent to the model.
- PDF, DOCX, TXT, MD, CSV, and JSON text extraction remains available.

## Runtime
- Static GitHub Pages app. No backend, terminal, Termux, or Gemini API key.
- Qwen2.5 1.5B runs in the browser through WebLLM.
- First use downloads model weights; WebGPU-capable browser and sufficient device memory are required.
- OCR downloads Tesseract.js and language data when an image is first processed.
- OCR extracts text from images; it does not describe objects, scenes, charts, or visual layout.
- Conversations are saved in the current browser's local storage.
- GitHub Pages hosts the application files; AI inference runs on the visitor's device.
