const KEY = "genzie-ai-conversations-v1";

export function loadChats() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function saveChats(chats) {
  localStorage.setItem(KEY, JSON.stringify(chats));
}

export function makeChat() {
  return { id: crypto.randomUUID(), title: "Percakapan baru", messages: [] };
}