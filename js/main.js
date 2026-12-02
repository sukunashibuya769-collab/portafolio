const menuButton = document.querySelector("#menu-button");
const mainMenu = document.querySelector("#main-menu");

menuButton?.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  const shouldOpen = !isOpen;
  menuButton.setAttribute("aria-expanded", String(shouldOpen));
  menuButton.setAttribute("aria-label", shouldOpen ? "Cerrar menú" : "Abrir menú");
  mainMenu.classList.toggle("hidden");
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth < 1024) {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Abrir menú");
      mainMenu.classList.add("hidden");
    }
  });
});

window.addEventListener("resize", () => {
  if (window.innerWidth >= 1024) {
    mainMenu.classList.remove("hidden");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menú");
  } else if (menuButton.getAttribute("aria-expanded") !== "true") {
    mainMenu.classList.add("hidden");
  }
});

const yearElement = document.querySelector("#current-year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

const evidenceContainer = document.querySelector("#evidence-sections");
const imageDialog = document.querySelector("#image-dialog");
const dialogImage = document.querySelector("#dialog-image");

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.animate(
        [
          { opacity: 0, transform: "translateY(22px)" },
          { opacity: 1, transform: "translateY(0)" }
        ],
        { duration: 650, easing: "cubic-bezier(.2,.75,.25,1)", fill: "both" }
      );
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

function openEvidenceImage(source, alt) {
  dialogImage.src = source;
  dialogImage.alt = alt;
  if (typeof imageDialog.showModal === "function") imageDialog.showModal();
}

document.querySelector("#close-image-dialog")?.addEventListener("click", () => imageDialog.close());
imageDialog?.addEventListener("click", (event) => {
  if (event.target === imageDialog) imageDialog.close();
});

fetch("img/manifest.json")
  .then((response) => {
    if (!response.ok) throw new Error("No se pudo cargar el manifiesto.");
    return response.json();
  })
  .then((sections) => {
    evidenceContainer.innerHTML = "";

    sections.forEach((section) => {
      const wrapper = document.createElement("article");
      wrapper.id = section.id;
      wrapper.className = "border-t-2 border-ink/25 pt-10";

      wrapper.innerHTML = `
        <div class="grid gap-4 lg:grid-cols-[220px_1fr]">
          <div>
            <p class="text-xs font-black uppercase tracking-widest text-yellow">Actividad ${section.number}</p>
            <p class="mt-3 text-sm text-ink/45">${(section.guide?.length || 0) + (section.work?.length || 0)} imágenes del documento</p>
          </div>
          <div>
            <h3 class="max-w-4xl text-3xl font-black uppercase leading-tight text-white lg:text-4xl">${section.title}</h3>
            <p class="mt-4 max-w-3xl leading-7 text-ink/55">${section.description}</p>
          </div>
        </div>
        ${section.guide?.length ? `
          <div class="mt-9 border-l-8 border-yellow pl-5">
            <p class="text-xs font-black uppercase tracking-[0.18em] text-yellow">Tema y guía del documento</p>
            <p class="mt-2 text-sm text-ink/45">Material de referencia utilizado antes de realizar el taller.</p>
          </div>
          <div class="guide-grid mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"></div>
        ` : ""}
        <div class="mt-10 border-l-8 border-red pl-5">
          <p class="text-xs font-black uppercase tracking-[0.18em] text-red">Evidencias del trabajo realizado</p>
          <p class="mt-2 text-sm text-ink/45">Resultado, desarrollo y entrega correspondiente al taller.</p>
        </div>
        <div class="work-grid mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"></div>
      `;

      const guideGrid = wrapper.querySelector(".guide-grid");
      const workGrid = wrapper.querySelector(".work-grid");

      function addCard(source, index, grid, kind) {
        const card = document.createElement("article");
        card.className = "group border-2 border-ink/25 bg-canvas p-2 text-left text-ink transition hover:-translate-y-1 hover:border-yellow";

        const alt = `${section.title} — evidencia ${index + 1}`;
        card.innerHTML = `
          <button type="button" class="evidence-preview block w-full text-left">
            <span class="grid aspect-[4/3] place-items-center overflow-hidden border border-ink/10 bg-white">
              <img src="${source}" alt="${alt}" loading="lazy" class="max-h-full max-w-full object-contain transition duration-500 group-hover:scale-[1.01]">
            </span>
            <span class="block px-1 pb-1 pt-4">
              <span class="text-xs font-black uppercase tracking-widest ${kind === "guide" ? "text-blue" : "text-red"}">${kind === "guide" ? "Tema / guía" : "Evidencia"} ${String(index + 1).padStart(2, "0")}</span>
              <span class="mt-1 block text-xs font-bold text-ink/50">Seleccionar para ampliar</span>
            </span>
          </button>
          <a href="${section.pdf}" target="_blank" rel="noopener noreferrer" class="mt-3 inline-flex min-h-11 items-center gap-2 border-t border-ink/20 px-1 pt-3 text-xs font-black uppercase tracking-wide text-blue hover:text-red">
            ${section.pdf.endsWith(".html") ? "Abrir portafolio completo" : "Abrir PDF del trabajo"} <span aria-hidden="true">↗</span>
          </a>
        `;
        card.querySelector(".evidence-preview").addEventListener("click", () => openEvidenceImage(source, alt));
        grid.appendChild(card);
        revealObserver.observe(card);
      }

      section.guide?.forEach((source, index) => addCard(source, index, guideGrid, "guide"));
      section.work?.forEach((source, index) => addCard(source, index, workGrid, "work"));

      evidenceContainer.appendChild(wrapper);
      revealObserver.observe(wrapper);
    });
  })
  .catch((error) => {
    evidenceContainer.innerHTML = `
      <div class="rounded-2xl border border-red-400/20 bg-red-400/5 p-6 text-red-200">
        No fue posible cargar las evidencias. ${error.message}
      </div>
    `;
  });
