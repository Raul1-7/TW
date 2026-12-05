// API Card
// API Name:        Open Library Search API
// Base URL:        https://openlibrary.org
// Endpoint used:   /search.json?q=javascript&limit=12
// HTTP method:     GET
// Status code seen: 200
// Fields used:     title, author_name, first_publish_year, cover_i

interface BookDoc {
    title: string;
    author_name?: string[];
    first_publish_year?: number;
    cover_i?: number;
}

interface OpenLibraryResponse {
    numFound: number;
    docs: BookDoc[];
}

const statusEl = document.getElementById("status") as HTMLParagraphElement;
const resultsEl = document.getElementById("results") as HTMLDivElement;
const searchForm = document.getElementById("searchForm") as HTMLFormElement;
const queryInput = document.getElementById("queryInput") as HTMLInputElement;
const searchBtn = document.getElementById("searchBtn") as HTMLButtonElement;

async function getJSON<T>(url: string): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    try {
        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return (await response.json()) as T;
    } finally {
        clearTimeout(timer);
    }
}


function setStatus(text: string): void {
    statusEl.textContent = text;
}

function createCard(item: BookDoc): HTMLElement {
    const card = document.createElement("div");
    card.className = "card";

    if (item.cover_i) {
        const img = document.createElement("img");
        img.src = `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg`;
        img.alt = item.title;
        img.className = "book-cover";
        card.appendChild(img);
    }

    const title = document.createElement("h3");
    title.textContent = item.title || "Titlu indisponibil";

    const author = document.createElement("p");
    const authorText = item.author_name && item.author_name.length > 0
        ? item.author_name.join(", ")
        : "Autor necunoscut";
    author.textContent = `Autor: ${authorText}`;

    const year = document.createElement("p");
    year.className = "book-year";
    year.textContent = item.first_publish_year
        ? `An apariție: ${item.first_publish_year}`
        : "An apariție: N/A";

    card.appendChild(title);
    card.appendChild(author);
    card.appendChild(year);

    return card;
}

function render(items: BookDoc[]): void {
    resultsEl.innerHTML = "";

    if (items.length === 0) {
        setStatus("No results found.");
        return;
    }

    items.forEach((item) => resultsEl.appendChild(createCard(item)));
    setStatus(`Loaded ${items.length} result(s).`);
}

function buildURL(query: string): string {
    const BASE_URL = "https://openlibrary.org/search.json";
    return `${BASE_URL}?q=${encodeURIComponent(query)}&limit=12`;
}

async function search(): Promise<void> {
    const query = queryInput.value.trim();
    if (!query) {
        setStatus("Please enter a search term.");
        return;
    }

    searchBtn.disabled = true;
    setStatus("Loading...");
    resultsEl.innerHTML = "";

    try {
        const data = await getJSON<OpenLibraryResponse>(buildURL(query));
        const items: BookDoc[] = data.docs || [];
        render(items);

        localStorage.setItem("lastQuery", query);
    } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setStatus(`Load failed: ${msg}`);
    } finally {
        searchBtn.disabled = false;
    }
}

searchForm.addEventListener("submit", (e: Event) => {
    e.preventDefault();
    search();
});


window.addEventListener("DOMContentLoaded", () => {
    const lastQuery = localStorage.getItem("lastQuery");
    if (lastQuery) {
        queryInput.value = lastQuery;
        search();
    }
});