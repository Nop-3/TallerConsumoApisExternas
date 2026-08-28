/* =========================================================
   Ejercicio 3: Pokédex
   API: https://pokeapi.co/
   Conceptos aplicados: fetch, promesas, async/await
   ========================================================= */

const BASE_URL = "https://pokeapi.co/api/v2/pokemon/";

const searchForm = document.getElementById("searchForm");
const pokemonInput = document.getElementById("pokemonInput");
const statusMsg = document.getElementById("statusMsg");
const card = document.getElementById("card");
const chips = document.querySelectorAll(".chip");

const pokeNumber = document.getElementById("pokeNumber");
const pokeName = document.getElementById("pokeName");
const pokeTypes = document.getElementById("pokeTypes");
const pokeImg = document.getElementById("pokeImg");
const pokeHeight = document.getElementById("pokeHeight");
const pokeWeight = document.getElementById("pokeWeight");
const pokeExp = document.getElementById("pokeExp");
const pokeAbilities = document.getElementById("pokeAbilities");
const pokeStats = document.getElementById("pokeStats");

/**
 * Busca un pokémon por nombre o número usando async/await.
 */
async function fetchPokemon(query) {
  const term = query.trim().toLowerCase();
  if (!term) return;

  showStatus("Buscando...");
  card.classList.add("hidden");

  try {
    const response = await fetch(`${BASE_URL}${term}`);

    if (response.status === 404) {
      throw new Error(`No se encontró ningún pokémon llamado o con número "${query}".`);
    }
    if (!response.ok) {
      throw new Error(`Error del servidor (${response.status}).`);
    }

    const data = await response.json();
    renderPokemon(data);
    showStatus("");
  } catch (error) {
    showStatus(error.message, true);
    console.error("Error al consumir PokéAPI:", error);
  }
}

function renderPokemon(data) {
  pokeNumber.textContent = `N.º ${String(data.id).padStart(3, "0")}`;
  pokeName.textContent = data.name;

  pokeTypes.innerHTML = data.types
    .map(t => `<span class="type-badge type-${t.type.name}">${t.type.name}</span>`)
    .join("");

  const artwork =
    data.sprites?.other?.["official-artwork"]?.front_default ||
    data.sprites?.front_default ||
    "";
  pokeImg.src = artwork;
  pokeImg.alt = data.name;

  pokeHeight.textContent = `${data.height / 10} m`;
  pokeWeight.textContent = `${data.weight / 10} kg`;
  pokeExp.textContent = data.base_experience ?? "—";

  pokeAbilities.innerHTML = data.abilities
    .map(a => `<span class="pill">${a.ability.name.replace(/-/g, " ")}</span>`)
    .join("");

  const maxStat = 180; // referencia visual para la barra de progreso
  pokeStats.innerHTML = data.stats
    .map(s => {
      const pct = Math.min(100, Math.round((s.base_stat / maxStat) * 100));
      return `
        <div class="power-stat-row">
          <span class="power-stat-name">${s.stat.name.replace(/-/g, " ")}</span>
          <div class="power-stat-bar">
            <div class="power-stat-fill" style="width:${pct}%"></div>
          </div>
          <span class="power-stat-num">${s.base_stat}</span>
        </div>
      `;
    })
    .join("");

  card.classList.remove("hidden");
}

function showStatus(msg, isError = false) {
  statusMsg.textContent = msg;
  statusMsg.classList.toggle("error", isError);
}

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  fetchPokemon(pokemonInput.value);
});

chips.forEach(chip => {
  chip.addEventListener("click", () => {
    const name = chip.dataset.pokemon;
    pokemonInput.value = name;
    fetchPokemon(name);
  });
});

// Pokémon de bienvenida
fetchPokemon("pikachu");
