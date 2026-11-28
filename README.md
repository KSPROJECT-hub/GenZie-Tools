# Genzie AI — GitHub Pages

## Publish
Upload every file in this repository to the repository root (not inside another folder). In GitHub, open **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save. Open the Pages URL after deployment.

## Runtime
- Static GitHub Pages site; no server setup, terminal, Termux, Gemini key, or backend API.
- AI inference uses WebLLM and a Qwen2.5 1.5B model in the browser.
- First use downloads model files from the model provider. Internet is required for that download.
- Requires a browser/device with WebGPU support and enough available memory. Performance varies by device.
- Conversations are stored in the current browser's local storage.
- TXT, MD, CSV, JSON, PDF, and DOCX text extraction is supported.
- Image files can be attached, but the configured Qwen text model does not understand image contents.
- This is a local browser AI, not a hosted multi-user AI service. GitHub Pages serves the application files; it does not run the model on GitHub servers.
