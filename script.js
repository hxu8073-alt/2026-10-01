const board = document.querySelector("#board");
const message = document.querySelector("#status");
const attemptsText = document.querySelector("#attempts");
const pairsText = document.querySelector("#pairs");
const resetButton = document.querySelector("#reset-button");

// 8 組不同的牌面，每組使用唯一的 pairId (1~8)
const sourceCards = [
  { pairId: 1, rank: "A", suit: "♠", color: "black" },
  { pairId: 2, rank: "Q", suit: "♥", color: "red" },
  { pairId: 3, rank: "7", suit: "♣", color: "black" },
  { pairId: 4, rank: "10", suit: "♦", color: "red" },
  { pairId: 5, rank: "K", suit: "♠", color: "black" },
  { pairId: 6, rank: "J", suit: "♥", color: "red" },
  { pairId: 7, rank: "9", suit: "♣", color: "black" },
  { pairId: 8, rank: "8", suit: "♦", color: "red" }
];

let deck = [];
let firstIndex = null;
let isLocked = false;
let attempts = 0;
let matchedPairs = 0;
let flipBackTimer = null;

function createMemoryDeck(showFaces) {
  const cards = [];

  for (const card of sourceCards) {
    cards.push({ ...card, isOpen: showFaces, matched: false });
    cards.push({ ...card, isOpen: showFaces, matched: false });
  }

  return cards;
}

// Fisher–Yates 洗牌函式
function shuffle(list) {
  for (let index = list.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    const temporary = list[index];
    list[index] = list[randomIndex];
    list[randomIndex] = temporary;
  }
}

function renderCard(button, card) {
  const showFace = card.isOpen || card.matched;
  const face = card.rank + " " + card.suit;

  button.textContent = showFace ? face : "★";
  button.classList.toggle("open", showFace);
  button.classList.toggle("red", card.color === "red");
  button.classList.toggle("matched", card.matched);
  button.setAttribute(
    "aria-label",
    card.matched ? face + "，已配對" : button.textContent
  );
}

function buildBoard() {
  board.replaceChildren();

  deck.forEach(function (card, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "card";
    button.addEventListener("click", function () {
      selectCard(index);
    });

    renderCard(button, card);
    board.append(button);
  });
}

function selectCard(index) {
  const card = deck[index];
  if (isLocked || card.isOpen || card.matched) return;

  card.isOpen = true;
  renderCard(board.children[index], card);

  if (firstIndex === null) {
    firstIndex = index;
    message.textContent = "請翻第二張牌";
    return;
  }

  checkPair(firstIndex, index);
}

function checkPair(first, second) {
  const firstCard = deck[first];
  const secondCard = deck[second];
  attempts = attempts + 1;

  if (firstCard.pairId === secondCard.pairId) {
    firstCard.matched = true;
    secondCard.matched = true;
    renderCard(board.children[first], firstCard);
    renderCard(board.children[second], secondCard);
    firstIndex = null;
    matchedPairs = matchedPairs + 1;
    renderStats();

    if (matchedPairs === sourceCards.length) {
      message.textContent = "全部配對完成！";
      return;
    }

    message.textContent = "配對成功，請翻下一張";
    return;
  }

  message.textContent = "牌面不同，稍後翻回";
  isLocked = true;
  renderStats();

  flipBackTimer = setTimeout(function () {
    firstCard.isOpen = false;
    secondCard.isOpen = false;
    renderCard(board.children[first], firstCard);
    renderCard(board.children[second], secondCard);
    firstIndex = null;
    isLocked = false;
    message.textContent = "請翻第一張牌";
  }, 800);
}

function renderStats() {
  attemptsText.textContent = attempts;
  pairsText.textContent = matchedPairs + " / " + sourceCards.length;
}

function initializeGame() {
  deck = createMemoryDeck(false);
  shuffle(deck);
  clearTimeout(flipBackTimer);
  firstIndex = null;
  isLocked = false;
  attempts = 0;
  matchedPairs = 0;
  buildBoard();
  message.textContent = "請翻第一張牌";
  renderStats();
}

resetButton.addEventListener("click", initializeGame);
initializeGame();
