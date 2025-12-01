let currentStop = parseInt(localStorage.getItem('currentStop') || '0', 10);

document.addEventListener('DOMContentLoaded', () => {
  // Mostrar solo las paradas completadas y la actual
  for (let i = 1; i <= 5; i++) {
    const section = document.getElementById(`stop-${i}`);
    if (i <= currentStop) {
      section.classList.remove('hidden'); // paradas ya completadas
    }
  }

  // Mostrar la siguiente parada pendiente (la actual)
  const currentSection = document.getElementById(`stop-${currentStop + 1}`);
  if (currentSection) {
    currentSection.classList.remove('hidden');
  }

  initPuzzle();
  initTrivia();
  initCanvas();
  initLetter();
  initFinal();
});


function completeStop(n) {
  if (currentStop < n) {
    currentStop = n;
    localStorage.setItem('currentStop', String(currentStop));
    const next = document.getElementById(`stop-${n + 1}`);
    if (next) {
      next.classList.remove('hidden');
      next.classList.add('fade-in');
    }
  }
}

function initPuzzle() {
  const puzzle = document.getElementById('puzzle');
  const checkBtn = document.getElementById('check-puzzle');
  const msg = document.getElementById('puzzle-msg');
  const order = shuffle([...Array(9).keys()]);
  const correct = [...Array(9).keys()];
  const imageUrl = 'img1.png';

  order.forEach((pos) => {
    const div = document.createElement('div');
    const x = (pos % 3) * -90;
    const y = Math.floor(pos / 3) * -90;
    div.style.backgroundImage = `url(${imageUrl})`;
    div.style.backgroundPosition = `${x}px ${y}px`;
    div.dataset.pos = pos;
    puzzle.appendChild(div);
  });

  let selected = null;
  puzzle.addEventListener('click', (e) => {
    const target = e.target.closest('div');
    if (!target) return;
    if (!selected) {
      selected = target;
      selected.style.outline = '2px solid deeppink';
    } else {
      swapNodes(selected, target);
      selected.style.outline = 'none';
      selected = null;
    }
  });

  checkBtn.addEventListener('click', () => {
    const nodes = [...puzzle.children];
    const current = nodes.map((n) => parseInt(n.dataset.pos, 10));
    if (arraysEqual(current, correct)) {
      msg.textContent = '¡Perfecto! Pista: “Sigue continua con el camino…”';
      puzzle.classList.add('completed');
      completeStop(1);
    } else {
      msg.textContent = 'Aún no. Intenta otro intercambio ❤️';
    }
  });
}

function swapNodes(a, b) {
  if (a === b) return;
  const aNext = a.nextSibling;
  const parent = a.parentNode;
  parent.insertBefore(a, b);
  parent.insertBefore(b, aNext);
}

function arraysEqual(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function initTrivia() {
  const form = document.getElementById('trivia-form');
  const msg = document.getElementById('trivia-msg');
  if (!form) return;

  const ANSWERS = {
    q1: '15 de octubre',
    q2: 'mano'
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const ok1 = normalize(data.get('q1')) === normalize(ANSWERS.q1);
    const ok2 = normalize(data.get('q2')) === normalize(ANSWERS.q2);

    if (ok1 && ok2) {
      msg.textContent = '¡Lo lograste! Pista: “Pinta lo que sueñas”.';
      completeStop(2);
    } else {
      msg.textContent = 'Casi… recuerda nuestros momentos más bonitos.';
    }
  });
}

function normalize(s) {
  return String(s || '').trim().toLowerCase();
}

function initCanvas() {
  const canvas = document.getElementById('draw-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const color = document.getElementById('color');
  const size = document.getElementById('size');
  const clear = document.getElementById('clear');
  const save = document.getElementById('save-drawing');
  const signature = document.getElementById('signature');
  const msg = document.getElementById('draw-msg');

  let drawing = false;
  canvas.addEventListener('mousedown', () => drawing = true);
  canvas.addEventListener('mouseup', () => drawing = false);
  canvas.addEventListener('mouseleave', () => drawing = false);
  canvas.addEventListener('mousemove', (e) => {
    if (!drawing) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.fillStyle = color.value;
    ctx.beginPath();
    ctx.arc(x, y, parseInt(size.value, 10), 0, Math.PI * 2);
    ctx.fill();
  });

  clear.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  });

  save.addEventListener('click', () => {
    // Si hay firma, la dibuja en la esquina inferior derecha
    if (signature.value.trim()) {
      ctx.font = '16px cursive';
      ctx.fillStyle = '#000';
      ctx.fillText(signature.value, canvas.width - 100, canvas.height - 10);
    }
    const dataUrl = canvas.toDataURL('image/png');
    localStorage.setItem('drawing', dataUrl);
    msg.textContent = 'Tu dibujo quedó hermoso. Sigamos…';
    completeStop(3);
  });
}

// Parada 4: Carta con efecto máquina de escribir
function initLetter() {
  const btn = document.getElementById('reveal-letter');
  const letter = document.getElementById('letter');
  const text = document.getElementById('letter-text');
  if (!btn) return;

  function typeWriter(message, element, i = 0) {
    if (i < message.length) {
      element.textContent += message.charAt(i);
      setTimeout(() => typeWriter(message, element, i + 1), 50);
    }
  }

  btn.addEventListener('click', () => {
    const message = `Te elijo cada día. Gracias por caminar conmigo. \n
Quiero que este camino nos lleve a más atardeceres, risas y aventuras.\n
Eres lo mas bonito que me ha pasado. ❤️ no me cansaré de decírtelo.\n
Con todo mi amor, para ti, hoy y siempre.\n
Mi Princesa Hermosa.`;
    letter.classList.remove('hidden');
    text.textContent = '';
    typeWriter(message, text);
    completeStop(4);
  });
}

// Parada 5: Final con celebración
function initFinal() {
  const finish = document.getElementById('finish');
  const messageBox = document.getElementById('final-message');
  const song = document.getElementById('final-song');
  if (!finish) return;

  let step = 0; // controla las fases del botón

  finish.addEventListener('click', () => {
    if (step === 0) {
      // Primer clic: agradecer y reproducir música
      if (song) {
        song.play().catch(err => {
          console.log("Error al reproducir la canción:", err);
        });
      }
      step = 1; // pasa a la segunda fase
      finish.textContent = "Enviar a WhatsApp"; // cambia el texto del botón
    } else if (step === 1) {
      // Segundo clic: enviar mensaje y dibujo
      const drawing = localStorage.getItem('drawing');
      const userMessage = messageBox ? messageBox.value.trim() : "";

      if (drawing) {
        // Descargar automáticamente el dibujo
        const link = document.createElement('a');
        link.href = drawing;
        link.download = 'dibujo.png';
        link.click();

        // Preparar texto para WhatsApp
        let text = "Te envío mi dibujo ❤️";
        if (userMessage) {
          text += `\n\nSu mensaje: "${userMessage}"`;
        }

        const phone = "59169726081"; // tu número con código de país
        const encodedText = encodeURIComponent(text);

        // Abrir WhatsApp en móvil
        window.location.href = `https://wa.me/${phone}?text=${encodedText}`;
      }

      document.body.classList.add('celebration');
      localStorage.clear();
      setTimeout(() => location.reload(), 3000);
    }
  });
}

function createHeart() {
  const heart = document.createElement('div');
  heart.classList.add('heart');

  // Colores románticos suaves
  const colors = ['#ff4d6d', '#ff9eb5', '#ffdde1', '#c77dff', '#70d6ff'];
  heart.style.color = colors[Math.floor(Math.random() * colors.length)];

  heart.textContent = '❤️';
  heart.style.left = Math.random() * window.innerWidth + 'px';
  heart.style.animationDuration = (3 + Math.random() * 5) + 's';

  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 8000);
}

function createFlower() {
  const flower = document.createElement('div');
  flower.classList.add('flower');

  // Variar entre flores
  const flowers = ['🌸', '🌹', '🌻', '🌼', '💮'];
  flower.textContent = flowers[Math.floor(Math.random() * flowers.length)];

  flower.style.left = Math.random() * window.innerWidth + 'px';
  document.body.appendChild(flower);

  setTimeout(() => flower.remove(), 5000);
}

// Generar corazones cada cierto tiempo
setInterval(createHeart, 1200);

// Generar flores cada cierto tiempo
setInterval(createFlower, 4500);
