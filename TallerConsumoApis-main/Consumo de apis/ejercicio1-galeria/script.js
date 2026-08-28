/* =========================================================
   Ejercicio 1: Galería de imágenes
   API: https://jsonplaceholder.typicode.com/photos
   Conceptos aplicados: fetch, promesas, async/await
   ========================================================= */

const API_URL = "https://jsonplaceholder.typicode.com/photos";
const PAGE_SIZE = 20; // cuántas fotos mostramos cada vez (de un total de 5000)

let allPhotos = [];      // todas las fotos que ya trajimos de la API
let filteredPhotos = [];  // fotos después de aplicar búsqueda/filtro
let renderedCount = 0;

const gallery = document.getElementById("gallery");
const statusBar = document.getElementById("statusBar");
const searchInput = document.getElementById("searchInput");
const albumFilter = document.getElementById("albumFilter");
const loadMoreBtn = document.getElementById("loadMoreBtn");

const modalOverlay = document.getElementById("modalOverlay");
const modalImg = document.getElementById("modalImg");
const modalTitle = document.getElementById("modalTitle");
const modalAlbum = document.getElementById("modalAlbum");
const modalId = document.getElementById("modalId");
const modalUrl = document.getElementById("modalUrl");
const modalClose = document.getElementById("modalClose");

/**
 * Trae las fotos desde la API usando async/await.
 * Solo pedimos los primeros 100 registros (10 álbumes) para no
 * saturar el navegador, ya que la API tiene 5000 fotos en total.
 */
async function fetchPhotos() {
  try {
    statusBar.textContent = "Cargando fotos...";
    const response = await fetch(`${API_URL}?_limit=100`);

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const data = await response.json();
    allPhotos = data;
    filteredPhotos = data;

    populateAlbumFilter(allPhotos);
    renderNextPage();
    statusBar.textContent = `${filteredPhotos.length} fotos encontradas (mostrando ${PAGE_SIZE} por página)`;
  } catch (error) {
    statusBar.textContent = "No se pudieron cargar las fotos. Intenta recargar la página.";
    console.error("Error al consumir la API:", error);
  }
}

function populateAlbumFilter(photos) {
  const albumIds = [...new Set(photos.map(p => p.albumId))].sort((a, b) => a - b);
  albumIds.forEach(id => {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = `Álbum ${id}`;
    albumFilter.appendChild(option);
  });
}

function renderNextPage() {
  const nextBatch = filteredPhotos.slice(renderedCount, renderedCount + PAGE_SIZE);

  nextBatch.forEach(photo => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <img src="${fallbackImage(photo.id, 300)}" alt="${escapeHtml(photo.title)}" loading="lazy">
      <div class="card-body">
        <span class="tag">Álbum ${photo.albumId}</span>
        <h3>${escapeHtml(photo.title)}</h3>
      </div>
    `;
    const image = card.querySelector("img");
    image.addEventListener("error", () => {
      image.onerror = null;
      image.src = fallbackImage(photo.id, 300);
    });
    card.addEventListener("click", () => openModal(photo));
    gallery.appendChild(card);
  });

  renderedCount += nextBatch.length;
  loadMoreBtn.disabled = renderedCount >= filteredPhotos.length;
  loadMoreBtn.textContent = loadMoreBtn.disabled
    ? "No hay más fotos"
    : "Cargar más fotos";
}

function applyFilters() {
  const term = searchInput.value.trim().toLowerCase();
  const albumId = albumFilter.value;

  filteredPhotos = allPhotos.filter(photo => {
    const matchesTerm = photo.title.toLowerCase().includes(term);
    const matchesAlbum = albumId === "" || photo.albumId === Number(albumId);
    return matchesTerm && matchesAlbum;
  });

  gallery.innerHTML = "";
  renderedCount = 0;
  renderNextPage();
  statusBar.textContent = `${filteredPhotos.length} fotos encontradas`;
}

function openModal(photo) {
  modalImg.src = photo.url;
  modalImg.alt = photo.title;
  modalImg.onerror = () => {
    modalImg.onerror = null;
    modalImg.src = fallbackImage(photo.id, 600);
  };
  modalTitle.textContent = photo.title;
  modalAlbum.textContent = `Álbum ${photo.albumId}`;
  modalId.textContent = `ID de la foto: ${photo.id}`;
  modalUrl.href = photo.url;
  modalOverlay.classList.remove("hidden");
}

/**
 * JSONPlaceholder usa via.placeholder.com para sus imágenes de ejemplo,
 * y ese servicio ya no responde de forma confiable. Cuando eso pasa,
 * generamos una imagen de respaldo con un color distinto por foto,
 * usando placehold.co (activo y estable).
 */
function fallbackImage(id, size) {
  const colors = ["7c8cff", "ff9f5a", "5ad1a0", "e05fb0", "ffd76a", "5aa9ff"];
  const color = colors[id % colors.length];
  return `https://placehold.co/${size}x${size}/${color}/1c1c1c?text=Foto+${id}`;
}

function closeModal() {
  modalOverlay.classList.add("hidden");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Eventos
searchInput.addEventListener("input", applyFilters);
albumFilter.addEventListener("change", applyFilters);
loadMoreBtn.addEventListener("click", renderNextPage);
modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// Inicio
fetchPhotos();
