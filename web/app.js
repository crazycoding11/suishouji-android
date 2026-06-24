const STORAGE_KEY = "quick-notes-pwa";
const state = {
  notes: loadNotes(),
  editingId: null,
  filter: "all",
  query: "",
  installPromptEvent: null,
};

const titleInput = document.querySelector("#titleInput");
const contentInput = document.querySelector("#contentInput");
const pinInput = document.querySelector("#pinInput");
const saveButton = document.querySelector("#saveButton");
const resetButton = document.querySelector("#resetButton");
const editorTitle = document.querySelector("#editorTitle");
const searchInput = document.querySelector("#searchInput");
const noteCount = document.querySelector("#noteCount");
const emptyState = document.querySelector("#emptyState");
const notesList = document.querySelector("#notesList");
const installButton = document.querySelector("#installButton");
const noteTemplate = document.querySelector("#noteTemplate");
const filterButtons = [...document.querySelectorAll(".filter-button")];

render();
registerEvents();
registerServiceWorker();

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const notes = raw ? JSON.parse(raw) : [];
    return Array.isArray(notes) ? notes : [];
  } catch {
    return [];
  }
}

function persistNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.notes));
}

function registerEvents() {
  saveButton.addEventListener("click", handleSave);
  resetButton.addEventListener("click", resetEditor);

  searchInput.addEventListener("input", (event) => {
    state.query = event.target.value.trim().toLowerCase();
    render();
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter;
      render();
    });
  });

  notesList.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
      return;
    }

    const noteId = button.closest(".note-card")?.dataset.noteId;
    if (!noteId) {
      return;
    }

    if (button.classList.contains("note-edit-button")) {
      startEditing(noteId);
      return;
    }

    if (button.classList.contains("note-delete-button")) {
      deleteNote(noteId);
      return;
    }

    if (button.classList.contains("note-pin-button")) {
      togglePin(noteId);
    }
  });

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    state.installPromptEvent = event;
    installButton.classList.remove("hidden");
  });

  installButton.addEventListener("click", async () => {
    if (!state.installPromptEvent) {
      return;
    }

    state.installPromptEvent.prompt();
    await state.installPromptEvent.userChoice;
    state.installPromptEvent = null;
    installButton.classList.add("hidden");
  });
}

function handleSave() {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title && !content) {
    titleInput.focus();
    return;
  }

  const timestamp = new Date().toISOString();
  const note = {
    id: state.editingId || createNoteId(),
    title: title || "未命名笔记",
    content: content || " ",
    pinned: pinInput.checked,
    updatedAt: timestamp,
    createdAt: timestamp,
  };

  if (state.editingId) {
    const existing = state.notes.find((item) => item.id === state.editingId);
    note.createdAt = existing?.createdAt || timestamp;
    state.notes = state.notes.map((item) => (item.id === state.editingId ? note : item));
  } else {
    state.notes = [note, ...state.notes];
  }

  persistNotes();
  resetEditor();
  render();
}

function createNoteId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function startEditing(noteId) {
  const note = state.notes.find((item) => item.id === noteId);
  if (!note) {
    return;
  }

  state.editingId = note.id;
  titleInput.value = note.title;
  contentInput.value = note.content.trim();
  pinInput.checked = note.pinned;
  editorTitle.textContent = "编辑笔记";
  saveButton.textContent = "更新笔记";
  resetButton.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetEditor() {
  state.editingId = null;
  titleInput.value = "";
  contentInput.value = "";
  pinInput.checked = false;
  editorTitle.textContent = "新建笔记";
  saveButton.textContent = "保存笔记";
  resetButton.classList.add("hidden");
}

function deleteNote(noteId) {
  state.notes = state.notes.filter((item) => item.id !== noteId);
  persistNotes();

  if (state.editingId === noteId) {
    resetEditor();
  }

  render();
}

function togglePin(noteId) {
  state.notes = state.notes.map((item) => {
    if (item.id !== noteId) {
      return item;
    }

    return {
      ...item,
      pinned: !item.pinned,
      updatedAt: new Date().toISOString(),
    };
  });

  persistNotes();
  render();
}

function getVisibleNotes() {
  const query = state.query;

  return [...state.notes]
    .filter((note) => {
      if (state.filter === "pinned" && !note.pinned) {
        return false;
      }

      if (!query) {
        return true;
      }

      return `${note.title} ${note.content}`.toLowerCase().includes(query);
    })
    .sort((left, right) => {
      if (left.pinned !== right.pinned) {
        return Number(right.pinned) - Number(left.pinned);
      }

      return new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime();
    });
}

function render() {
  const visibleNotes = getVisibleNotes();
  notesList.innerHTML = "";

  visibleNotes.forEach((note) => {
    const fragment = noteTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".note-card");
    const title = fragment.querySelector(".note-title");
    const date = fragment.querySelector(".note-date");
    const content = fragment.querySelector(".note-content");
    const badge = fragment.querySelector(".note-badge");
    const pinButton = fragment.querySelector(".note-pin-button");

    card.dataset.noteId = note.id;
    title.textContent = note.title;
    date.textContent = formatDate(note.updatedAt);
    content.textContent = note.content.trim();
    pinButton.textContent = note.pinned ? "取消置顶" : "置顶";

    if (note.pinned) {
      badge.classList.remove("hidden");
    }

    notesList.appendChild(fragment);
  });

  noteCount.textContent = `${visibleNotes.length} 条`;
  emptyState.classList.toggle("hidden", visibleNotes.length > 0);

  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === state.filter);
  });
}

function formatDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  try {
    await navigator.serviceWorker.register("sw.js");
  } catch (error) {
    console.error("Service worker 注册失败:", error);
  }
}
