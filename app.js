(() => {

  const CHARACTERS = [
    { id: "yuji", name: "Yuji" },
    { id: "megumi", name: "Megumi" },
    { id: "nobara", name: "Nobara" },
    { id: "gojo", name: "Gojo" },
    { id: "geto", name: "Geto" },
    { id: "yuta", name: "Yuta" },
    { id: "maki", name: "Maki" },
    { id: "toge", name: "Toge" },
    { id: "panda", name: "Panda" },
    { id: "nanami", name: "Nanami" },
    { id: "sakuna", name: "Sukuna" },
    { id: "toji", name: "Toji" },
    { id: "choso", name: "Choso" },
    { id: "mahito", name: "Mahito" },
    { id: "todo", name: "Todo" }
  ];

  const CARD_BACK_SRC = "Img/images (4).jpg";

  const TOTAL_PAIRS = CHARACTERS.length;

  const gridEl = document.getElementById("memory-grid");
  const welcomeModal = document.getElementById("welcome-modal");
  const startBtn = document.getElementById("start-btn");
  const restartPeekBtn = document.getElementById("restart-peek-btn");
  const giveUpBtn = document.getElementById("give-up-btn");
  const playAgainBtn = document.getElementById("play-again-btn");

  const victoryModal = document.getElementById("victory-modal");
  const victoryFrame = document.getElementById("victory-image-frame");
  const victoryImg = document.getElementById("victory-image");

  const bgMusic = document.getElementById("bg-music");
  const bubblesLayer = document.getElementById("bubbles-layer");

  let flippedCards = [];
  let matchedPairs = 0;
  let isLocked = false;
  let peekTimeout = null;


  function createBubbles() {
    const bubbleCount = 20;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < bubbleCount; i++) {
      const bubble = document.createElement("span");
      bubble.className = "aero-bubble";

      const size = 18 + Math.random() * 52;
      const left = Math.random() * 96;
      const duration = 14 + Math.random() * 14;
      const delay = -Math.random() * duration;
      const sway = (Math.random() - 0.5) * 70;
      const maxOpacity = 0.35 + Math.random() * 0.3;

      bubble.style.width = `${size.toFixed(1)}px`;
      bubble.style.height = `${size.toFixed(1)}px`;
      bubble.style.left = `${left.toFixed(2)}%`;
      bubble.style.setProperty("--dur", `${duration.toFixed(1)}s`);
      bubble.style.setProperty("--delay", `${delay.toFixed(1)}s`);
      bubble.style.setProperty("--sway", `${sway.toFixed(1)}px`);
      bubble.style.setProperty("--max-opacity", maxOpacity.toFixed(2));

      fragment.appendChild(bubble);
    }

    bubblesLayer.appendChild(fragment);
  }

 
  function startMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.45;
    bgMusic.loop = true;
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
    }
  }

  function setupVictoryImage() {
    const rawSrc = (victoryImg.getAttribute("src") || "").trim();
    if (!rawSrc) {
      victoryFrame.classList.remove("has-image");
      return;
    }
    victoryFrame.classList.add("has-image");
  }

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function createCardElement(character, index) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memory-card";
    card.dataset.id = character.id;
    card.dataset.index = String(index);
    card.setAttribute("aria-label", "Carta oculta");


    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back">
          <img src="${CARD_BACK_SRC}" alt="Reverso de carta" draggable="false" />
        </div>
        <div class="card-face card-front">
          <img src="Img/characters/${character.id}.jpg" alt="${character.name}" draggable="false" />
          <span class="card-name">${character.name}</span>
        </div>
      </div>
    `;

    card.addEventListener("click", () => handleCardClick(card, character.name));
    return card;
  }

  function handleCardClick(card, charName) {
    if (isLocked) return;
    if (card.classList.contains("is-flipped") || card.classList.contains("is-matched")) {
      return;
    }

    card.classList.add("is-flipped");
    card.setAttribute("aria-label", `Carta de ${charName}`);
    flippedCards.push(card);

    if (flippedCards.length < 2) return;

    const [firstCard, secondCard] = flippedCards;
    const isMatch = firstCard.dataset.id === secondCard.dataset.id;

    if (isMatch) {
      firstCard.classList.add("is-matched", "just-matched");
      secondCard.classList.add("is-matched", "just-matched");
      flippedCards = [];
      matchedPairs += 1;

      if (matchedPairs === TOTAL_PAIRS) {
        setTimeout(showVictoryModal, 480);
      }
    } else {
      isLocked = true;
      setTimeout(() => {
        firstCard.classList.remove("is-flipped");
        secondCard.classList.remove("is-flipped");
        firstCard.setAttribute("aria-label", "Carta oculta");
        secondCard.setAttribute("aria-label", "Carta oculta");
        flippedCards = [];
        isLocked = false;
      }, 720);
    }
  }

  function showVictoryModal() {
    setupVictoryImage();
    victoryModal.hidden = false;
  }

  function hideVictoryModal() {
    victoryModal.hidden = true;
  }

  function giveUp() {
    if (peekTimeout) {
      clearTimeout(peekTimeout);
      peekTimeout = null;
    }
    isLocked = true;
    flippedCards = [];
    const cards = gridEl.querySelectorAll(".memory-card");
    cards.forEach((c) => c.classList.add("is-flipped"));
    showVictoryModal();
  }

  function initGame({ withPeek = false } = {}) {
    if (peekTimeout) {
      clearTimeout(peekTimeout);
      peekTimeout = null;
    }

    hideVictoryModal();

    flippedCards = [];
    matchedPairs = 0;
    isLocked = false;

    const deck = shuffle([...CHARACTERS, ...CHARACTERS]);
    gridEl.innerHTML = "";

    const fragment = document.createDocumentFragment();
    deck.forEach((character, index) => {
      fragment.appendChild(createCardElement(character, index));
    });
    gridEl.appendChild(fragment);

    if (withPeek) {
      isLocked = true;
      const cards = gridEl.querySelectorAll(".memory-card");
      cards.forEach((c) => c.classList.add("is-flipped"));

      peekTimeout = setTimeout(() => {
        cards.forEach((c) => {
          c.classList.remove("is-flipped");
          c.setAttribute("aria-label", "Carta oculta");
        });
        isLocked = false;
        peekTimeout = null;
      }, 2500);
    }
  }


  startBtn.addEventListener("click", () => {
    welcomeModal.hidden = true;
    startMusic();
    initGame({ withPeek: true });
  });


  restartPeekBtn.addEventListener("click", () => initGame({ withPeek: true }));
  playAgainBtn.addEventListener("click", () => initGame({ withPeek: true }));


  giveUpBtn.addEventListener("click", giveUp);


  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !victoryModal.hidden) {
      hideVictoryModal();
    }
  });


  createBubbles();
  setupVictoryImage();
  initGame({ withPeek: false });
})();