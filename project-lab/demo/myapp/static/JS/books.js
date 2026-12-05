"use strict";
// API Card
// API Name:        Open Library Search API
// Base URL:        https://openlibrary.org
// Endpoint used:   /search.json?q=javascript&limit=12
// HTTP method:     GET
// Status code seen: 200
// Fields used:     title, author_name, first_publish_year, cover_i
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const searchForm = document.getElementById("searchForm");
const queryInput = document.getElementById("queryInput");
const searchBtn = document.getElementById("searchBtn");
function getJSON(url) {
    return __awaiter(this, void 0, void 0, function* () {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        try {
            const response = yield fetch(url, { signal: controller.signal });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return (yield response.json());
        }
        finally {
            clearTimeout(timer);
        }
    });
}
function setStatus(text) {
    statusEl.textContent = text;
}
function createCard(item) {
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
function render(items) {
    resultsEl.innerHTML = "";
    if (items.length === 0) {
        setStatus("No results found.");
        return;
    }
    items.forEach((item) => resultsEl.appendChild(createCard(item)));
    setStatus(`Loaded ${items.length} result(s).`);
}
function buildURL(query) {
    const BASE_URL = "https://openlibrary.org/search.json";
    return `${BASE_URL}?q=${encodeURIComponent(query)}&limit=12`;
}
function search() {
    return __awaiter(this, void 0, void 0, function* () {
        const query = queryInput.value.trim();
        if (!query) {
            setStatus("Please enter a search term.");
            return;
        }
        searchBtn.disabled = true;
        setStatus("Loading...");
        resultsEl.innerHTML = "";
        try {
            const data = yield getJSON(buildURL(query));
            const items = data.docs || [];
            render(items);
            localStorage.setItem("lastQuery", query);
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : "Unknown error";
            setStatus(`Load failed: ${msg}`);
        }
        finally {
            searchBtn.disabled = false;
        }
    });
}
searchForm.addEventListener("submit", (e) => {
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
