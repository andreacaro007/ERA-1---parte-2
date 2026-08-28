/* ==========================================================================
   PROCESOS, HILOS Y CONCURRENCIA — lógica e interactividad
   ========================================================================== */

(function () {
  'use strict';

  const TOTAL_SLIDES = 23;
  let currentSlide = 1;

  const slidesEl = document.getElementById('slides');
  const navItems = Array.from(document.querySelectorAll('.nav-item'));
  const progressFill = document.getElementById('progressFill');
  const sectionCounter = document.getElementById('sectionCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const dotsWrap = document.getElementById('dots');
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebarScrim = document.getElementById('sidebarScrim');

  /* ------------------------------------------------------------------ */
  /* Navegación entre secciones                                          */
  /* ------------------------------------------------------------------ */

  function buildDots() {
    for (let i = 1; i <= TOTAL_SLIDES; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot';
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Ir a la sección ' + i);
      dot.dataset.target = String(i);
      dot.addEventListener('click', () => goToSlide(i));
      dotsWrap.appendChild(dot);
    }
  }

  function goToSlide(n) {
    if (n < 1 || n > TOTAL_SLIDES) return;
    currentSlide = n;

    document.querySelectorAll('.slide').forEach((s) => {
      s.classList.toggle('active', Number(s.dataset.index) === n);
    });

    navItems.forEach((item) => {
      item.classList.toggle('active', Number(item.dataset.target) === n);
    });

    const dots = dotsWrap.querySelectorAll('.dot');
    dots.forEach((d) => d.classList.toggle('active', Number(d.dataset.target) === n));

    progressFill.style.width = (n / TOTAL_SLIDES * 100).toFixed(1) + '%';
    sectionCounter.textContent = n + ' / ' + TOTAL_SLIDES;

    prevBtn.disabled = n === 1;
    nextBtn.disabled = n === TOTAL_SLIDES;
    nextBtn.textContent = n === TOTAL_SLIDES ? 'Fin de la unidad' : 'Siguiente →';

    // Llevar el foco al título de la sección para lectores de pantalla y teclado
    const activeSlide = document.getElementById('slide-' + n);
    if (activeSlide) {
      const title = activeSlide.querySelector('.slide-title');
      if (title) {
        title.setAttribute('tabindex', '-1');
        title.focus({ preventScroll: true });
      }
    }

    const activeNav = document.querySelector('.nav-item.active');
    if (activeNav) activeNav.scrollIntoView({ block: 'nearest' });

    window.scrollTo({ top: 0, behavior: 'auto' });
    closeSidebar();
  }

  navItems.forEach((item) => {
    item.addEventListener('click', () => goToSlide(Number(item.dataset.target)));
  });

  prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight') goToSlide(currentSlide + 1);
    if (e.key === 'ArrowLeft') goToSlide(currentSlide - 1);
  });

  /* ------------------------------------------------------------------ */
  /* Sidebar móvil                                                       */
  /* ------------------------------------------------------------------ */

  function openSidebar() {
    sidebar.classList.add('open');
    sidebarScrim.classList.add('show');
    sidebarToggle.setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarScrim.classList.remove('show');
    sidebarToggle.setAttribute('aria-expanded', 'false');
  }

  sidebarToggle.addEventListener('click', () => {
    if (sidebar.classList.contains('open')) closeSidebar();
    else openSidebar();
  });

  sidebarScrim.addEventListener('click', closeSidebar);

  /* ------------------------------------------------------------------ */
  /* Preguntas de análisis — "Mostrar respuesta"                         */
  /* ------------------------------------------------------------------ */

  document.querySelectorAll('.quiz').forEach((quiz) => {
    const btn = quiz.querySelector('.reveal-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      quiz.classList.add('answered');
    });
  });

  /* ------------------------------------------------------------------ */
  /* Diagrama de estados del proceso (sección 2)                         */
  /* ------------------------------------------------------------------ */

  const stateInfo = {
    new: {
      title: 'Nuevo',
      text: 'El proceso fue creado (por ejemplo, mediante fork() o al abrir una aplicación) pero el sistema operativo aún no terminó de reservarle recursos. Todavía no compite por la CPU.'
    },
    ready: {
      title: 'Listo',
      text: 'El proceso tiene todos los recursos que necesita salvo la CPU. Está en la cola de procesos que el planificador puede seleccionar en cualquier momento.'
    },
    running: {
      title: 'Ejecutando',
      text: 'El proceso tiene la CPU asignada y sus instrucciones se están ejecutando. Solo un proceso por núcleo puede estar en este estado a la vez.'
    },
    blocked: {
      title: 'Bloqueado o en espera',
      text: 'El proceso no puede continuar porque espera un evento externo: una operación de E/S, datos de red o una señal de otro proceso. Aunque tuviera la CPU disponible, no podría avanzar.'
    },
    terminated: {
      title: 'Terminado',
      text: 'El proceso finalizó su ejecución (normal o anormalmente). El sistema operativo conserva parte de su información hasta que el proceso padre la recoge, y luego libera sus recursos.'
    }
  };

  const stateDetail = document.getElementById('stateDetail');
  const stateNodes = document.querySelectorAll('.state-diagram .node');

  function setActiveState(nodeEl) {
    stateNodes.forEach((n) => n.classList.remove('active-node'));
    nodeEl.classList.add('active-node');
    const key = nodeEl.dataset.state;
    const info = stateInfo[key];
    if (info && stateDetail) {
      stateDetail.innerHTML = '<strong>' + info.title + '</strong><p>' + info.text + '</p>';
    }
  }

  stateNodes.forEach((node) => {
    node.addEventListener('click', () => setActiveState(node));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setActiveState(node);
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /* PCB — campos interactivos (sección 3)                                */
  /* ------------------------------------------------------------------ */

  const pcbInfo = {
    pid: 'Número único que identifica al proceso ante el sistema operativo. Permite referenciarlo en llamadas al sistema, señales y estructuras de administración.',
    state: 'Estado actual del proceso (Nuevo, Listo, Ejecutando, Bloqueado o Terminado). Determina qué puede hacer el planificador con él en este momento.',
    pc: 'Dirección de la próxima instrucción que el proceso debe ejecutar. Se guarda al suspenderlo para poder retomarlo exactamente donde quedó.',
    regs: 'Contenido de los registros de la CPU en el instante en que el proceso fue interrumpido, necesario para restaurar su ejecución sin pérdida de información.',
    sched: 'Datos que el planificador usa para decidir cuándo asignarle la CPU: prioridad, tiempo ya utilizado, cola a la que pertenece.',
    mem: 'Referencias a las estructuras que describen su espacio de direcciones: tablas de páginas, límites de memoria asignada.',
    io: 'Lista de archivos abiertos, sockets y dispositivos de E/S en uso, necesaria para liberar o restaurar esos recursos correctamente.'
  };

  const pcbDetail = document.getElementById('pcbDetail');
  document.querySelectorAll('.pcb-fields li').forEach((li) => {
    li.addEventListener('click', () => {
      document.querySelectorAll('.pcb-fields li').forEach((el) => el.classList.remove('active-field'));
      li.classList.add('active-field');
      const key = li.dataset.field;
      if (pcbDetail && pcbInfo[key]) pcbDetail.textContent = pcbInfo[key];
    });
  });

  /* ------------------------------------------------------------------ */
  /* Simulador de condición de carrera (sección 11)                      */
  /* ------------------------------------------------------------------ */

  const raceBtn = document.getElementById('raceSimBtn');
  const raceLog = document.getElementById('raceLog');
  const raceCounterEl = document.getElementById('raceCounter');

  const raceSteps = [
    { actor: 'Hilo A', action: 'lee contador → 0' },
    { actor: 'Hilo B', action: 'lee contador → 0' },
    { actor: 'Hilo A', action: 'calcula 0 + 1 = 1' },
    { actor: 'Hilo B', action: 'calcula 0 + 1 = 1' },
    { actor: 'Hilo A', action: 'escribe contador = 1' },
    { actor: 'Hilo B', action: 'escribe contador = 1 (sobrescribe el resultado de A)' }
  ];

  let raceIndex = 0;

  function resetRace() {
    raceIndex = 0;
    if (raceCounterEl) raceCounterEl.textContent = '0';
    if (raceLog) raceLog.innerHTML = '<p class="log-empty">Presiona el botón para ver, paso a paso, cómo se pierde un incremento.</p>';
    if (raceBtn) raceBtn.textContent = 'Simular ejecución entrelazada';
  }

  function stepRace() {
    if (!raceLog || !raceCounterEl) return;

    if (raceIndex === 0) raceLog.innerHTML = '';

    if (raceIndex < raceSteps.length) {
      const step = raceSteps[raceIndex];
      const line = document.createElement('p');
      line.textContent = (raceIndex + 1) + '. ' + step.actor + ' — ' + step.action;
      raceLog.appendChild(line);

      if (step.action.includes('escribe')) {
        raceCounterEl.textContent = '1';
      }

      raceIndex++;

      if (raceIndex === raceSteps.length) {
        const final = document.createElement('p');
        final.className = 'log-final';
        final.textContent = 'Resultado final: contador = 1 (se esperaban 2 incrementos). Un incremento se perdió.';
        raceLog.appendChild(final);
        raceBtn.textContent = 'Reiniciar simulación';
      }
    } else {
      resetRace();
    }
  }

  if (raceBtn) {
    resetRace();
    raceBtn.addEventListener('click', stepRace);
  }

  /* ------------------------------------------------------------------ */
  /* Simulador productor-consumidor (sección 14)                         */
  /* ------------------------------------------------------------------ */

  const BUFFER_CAPACITY = 5;
  let bufferCount = 0;

  const pcBufferEl = document.getElementById('pcBuffer');
  const pcStatusEl = document.getElementById('pcStatus');
  const pcMessageEl = document.getElementById('pcMessage');
  const pcProduceBtn = document.getElementById('pcProduceBtn');
  const pcConsumeBtn = document.getElementById('pcConsumeBtn');

  function renderBuffer() {
    if (!pcBufferEl) return;
    pcBufferEl.innerHTML = '';
    for (let i = 0; i < BUFFER_CAPACITY; i++) {
      const slot = document.createElement('div');
      slot.className = 'pc-slot' + (i < bufferCount ? ' filled' : '');
      pcBufferEl.appendChild(slot);
    }
    pcStatusEl.textContent = 'Buffer: ' + bufferCount + ' / ' + BUFFER_CAPACITY;
  }

  function setPcMessage(msg) {
    if (pcMessageEl) pcMessageEl.textContent = msg || '';
  }

  if (pcProduceBtn && pcConsumeBtn) {
    renderBuffer();

    pcProduceBtn.addEventListener('click', () => {
      if (bufferCount >= BUFFER_CAPACITY) {
        setPcMessage('Buffer lleno: el productor debe esperar a que el consumidor libere espacio.');
        return;
      }
      bufferCount++;
      setPcMessage('');
      renderBuffer();
    });

    pcConsumeBtn.addEventListener('click', () => {
      if (bufferCount <= 0) {
        setPcMessage('Buffer vacío: el consumidor debe esperar a que el productor deposite datos.');
        return;
      }
      bufferCount--;
      setPcMessage('');
      renderBuffer();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Inicialización                                                       */
  /* ------------------------------------------------------------------ */

  buildDots();
  goToSlide(1);
})();
