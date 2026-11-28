import { getEngine, generateReply } from "./ai.js";
import { loadChats, saveChats, makeChat } from "./storage.js";
import { extractAttachment } from "./file-reader.js";

const $ = id => document.getElementById(id);
let chats = loadChats();
let activeId = chats[0]?.id || null;
let selectedFiles = [];
let busy = false;
let paused = false;
let stopRequested = false;
let pauseWaiter = null;

function activeChat() {
  return chats.find(chat => chat.id === activeId);
}

function persist() {
  saveChats(chats);
}

function createChat() {
  const chat = makeChat();
  chats.unshift(chat);
  activeId = chat.id;
  persist();
  render();
}

function renderHistory() {
  const host = $("history");
  host.replaceChildren();
  for (const chat of chats) {
    const button = document.createElement("button");
    button.textContent = chat.title;
    button.className = chat.id === activeId ? "active" : "";
    button.title = chat.title;
    button.onclick = () => { activeId = chat.id; render(); };
    host.append(button);
  }
}

function renderMessages() {
  const host = $("messages");
  host.replaceChildren();
  const chat = activeChat();
  if (!chat || !chat.messages.length) {
    const welcome = document.createElement("div");
    welcome.className = "welcome";
    welcome.innerHTML = '<div class="spark">✦</div><h1>Ada yang bisa kubantu?</h1><p>Tanyakan sesuatu, minta penjelasan, atau unggah dokumen.</p>';
    host.append(welcome);
    return;
  }
  for (const message of chat.messages) {
    const row = document.createElement("div");
    row.className = `message ${message.role}`;
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = message.role === "user" ? "K" : "✦";
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = message.content;
    row.append(avatar, bubble);
    host.append(row);
  }
  host.scrollTop = host.scrollHeight;
}

function render() {
  renderHistory();
  renderMessages();
}

function setBusy(value) {
  busy = value;
  $("send").disabled = value;
  $("pause").disabled = !value;
  $("stop").disabled = !value;
}

async function waitWhilePaused() {
  while (paused && !stopRequested) {
    await new Promise(resolve => { pauseWaiter = resolve; });
    pauseWaiter = null;
  }
}

async function sendMessage() {
  const prompt = $("prompt").value.trim();
  if (busy || (!prompt && !selectedFiles.length)) return;
  if (!activeChat()) createChat();

  setBusy(true);
  stopRequested = false;
  paused = false;

  try {
    const attachments = [];
    for (const file of selectedFiles) {
      attachments.push(`\n\n[File: ${file.name}]\n${await extractAttachment(file)}`);
    }

    const content = prompt + attachments.join("");
    selectedFiles = [];
    $("file-input").value = "";
    $("file-list").textContent = "";
    $("prompt").value = "";

    const chat = activeChat();
    chat.messages.push({ role: "user", content });
    if (chat.messages.length === 1) chat.title = (prompt || "Lampiran").slice(0, 36);
    chat.messages.push({ role: "assistant", content: "" });
    render();

    $("status-text").textContent = "Menyiapkan model AI…";
    const engine = await getEngine(progress => {
      $("status-text").textContent = progress;
    });
    $("status-text").textContent = "AI siap";
    $("model-status").classList.add("ready");

    const history = chat.messages.slice(0, -1).map(message => ({
      role: message.role,
      content: message.content
    }));
    let answer = "";
    for await (const token of generateReply(engine, history)) {
      await waitWhilePaused();
      if (stopRequested) break;
      answer += token;
      chat.messages[chat.messages.length - 1].content = answer;
      renderMessages();
    }
    if (stopRequested && !answer) {
      chat.messages[chat.messages.length - 1].content = "Respons dihentikan.";
    }
    persist();
  } catch (error) {
    const chat = activeChat();
    if (chat) {
      chat.messages.push({ role: "assistant", content: `Gagal menjalankan AI: ${error.message}` });
      renderMessages();
    }
    $("status-text").textContent = "AI gagal dimuat";
  } finally {
    paused = false;
    stopRequested = false;
    setBusy(false);
    $("pause").textContent = "Ⅱ Pause";
    persist();
  }
}

$("new-chat").onclick = createChat;
$("mobile-new").onclick = createChat;
$("send").onclick = sendMessage;
$("prompt").addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});
$("attach").onclick = () => $("file-input").click();
$("file-input").onchange = event => {
  selectedFiles = [...event.target.files];
  $("file-list").textContent = selectedFiles.map(file => file.name).join(" · ");
};
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "▶ Lanjut" : "Ⅱ Pause";
  if (!paused && pauseWaiter) pauseWaiter();
};
$("stop").onclick = () => {
  stopRequested = true;
  paused = false;
  if (pauseWaiter) pauseWaiter();
};
$("clear-chat").onclick = () => {
  if (!activeChat()) return;
  chats = chats.filter(chat => chat.id !== activeId);
  activeId = chats[0]?.id || null;
  persist();
  render();
};
$("messages").addEventListener("click", event => {
  const button = event.target.closest("[data-prompt]");
  if (button) {
    $("prompt").value = button.dataset.prompt;
    $("prompt").focus();
  }
});

if (!chats.length) createChat();
else render();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}