// Flashcard Quiz App - CodeAlpha Task 1
// Features: show answer, next/previous, add/edit/delete cards, localStorage persistence.

const STORAGE_KEY = "codealpha_flashcards";

const DEFAULT_CARDS = [
  { q: "What does HTML stand for?", a: "HyperText Markup Language" },
  { q: "Which language adds interactivity to web pages?", a: "JavaScript" },
  { q: "What does CSS stand for?", a: "Cascading Style Sheets" },
  { q: "Which Git command uploads commits to a remote repository?", a: "git push" },
  { q: "What is the time complexity of binary search?", a: "O(log n)" },
];

// ---- State ----
let cards = loadCards();
let index = 0;
let showingAnswer = false;
let editingIndex = null; // null = adding, number = editing

// ---- DOM ----
const $ = (id) => document.getElementById(id);
const card = $("card");
const cardText = $("cardText");
const cardSide = $("cardSide");
const counter = $("counter");
const showBtn = $("showBtn");
const prevBtn = $("prevBtn");
const nextBtn = $("nextBtn");
const addBtn = $("addBtn");
const editBtn = $("editBtn");
const deleteBtn = $("deleteBtn");
const editor = $("editor");
const editorForm = $("editorForm");
const editorTitle = $("editorTitle");
const qInput = $("qInput");
const aInput = $("aInput");
const cancelBtn = $("cancelBtn");

// ---- Storage ----
function loadCards() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) { /* ignore corrupt data */ }
  return DEFAULT_CARDS.map((c) => ({ ...c }));
}

function saveCards() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch (e) { /* storage unavailable */ }
}

// ---- Rendering ----
function render() {
  const hasCards = cards.length > 0;

  if (!hasCards) {
    cardSide.textContent = "";
    cardText.textContent = "No flashcards yet. Click \"+ Add\" to create one.";
    counter.textContent = "Card 0 of 0";
    card.classList.remove("flipped");
  } else {
    const current = cards[index];
    cardSide.textContent = showingAnswer ? "Answer" : "Question";
    cardText.textContent = showingAnswer ? current.a : current.q;
    counter.textContent = `Card ${index + 1} of ${cards.length}`;
    card.classList.toggle("flipped", showingAnswer);
  }

  showBtn.textContent = showingAnswer ? "Show Question" : "Show Answer";
  showBtn.disabled = !hasCards;
  prevBtn.disabled = !hasCards || index === 0;
  nextBtn.disabled = !hasCards || index === cards.length - 1;
  editBtn.disabled = !hasCards;
  deleteBtn.disabled = !hasCards;
}

// ---- Actions ----
function toggleAnswer() {
  if (!cards.length) return;
  showingAnswer = !showingAnswer;
  render();
}

function goTo(newIndex) {
  if (newIndex < 0 || newIndex >= cards.length) return;
  index = newIndex;
  showingAnswer = false;
  render();
}

function openEditor(editIdx = null) {
  editingIndex = editIdx;
  if (editIdx === null) {
    editorTitle.textContent = "Add Flashcard";
    qInput.value = "";
    aInput.value = "";
  } else {
    editorTitle.textContent = "Edit Flashcard";
    qInput.value = cards[editIdx].q;
    aInput.value = cards[editIdx].a;
  }
  editor.showModal();
  qInput.focus();
}

function saveCard(e) {
  const q = qInput.value.trim();
  const a = aInput.value.trim();
  if (!q || !a) {
    e.preventDefault(); // keep dialog open if empty
    return;
  }
  if (editingIndex === null) {
    cards.push({ q, a });
    index = cards.length - 1; // jump to the new card
  } else {
    cards[editingIndex] = { q, a };
  }
  showingAnswer = false;
  saveCards();
  render();
}

function deleteCard() {
  if (!cards.length) return;
  if (!confirm("Delete this flashcard?")) return;
  cards.splice(index, 1);
  if (index >= cards.length) index = Math.max(0, cards.length - 1);
  showingAnswer = false;
  saveCards();
  render();
}

// ---- Events ----
showBtn.addEventListener("click", toggleAnswer);
card.addEventListener("click", toggleAnswer);
prevBtn.addEventListener("click", () => goTo(index - 1));
nextBtn.addEventListener("click", () => goTo(index + 1));
addBtn.addEventListener("click", () => openEditor(null));
editBtn.addEventListener("click", () => openEditor(index));
deleteBtn.addEventListener("click", deleteCard);
editorForm.addEventListener("submit", saveCard);
cancelBtn.addEventListener("click", () => editor.close());

document.addEventListener("keydown", (e) => {
  if (editor.open) return;
  if (e.key === "ArrowRight") goTo(index + 1);
  else if (e.key === "ArrowLeft") goTo(index - 1);
  else if (e.key === " ") { e.preventDefault(); toggleAnswer(); }
});

render();
