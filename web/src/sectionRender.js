// src/sectionRender.js
import { loadData } from "./sectionData.js";

function ensureContainer(sectionId){
  const sec = document.getElementById(sectionId);
  if(!sec) return null;
  let cont = sec.querySelector('.card-container');
  if(!cont){
    cont = document.createElement('div');
    cont.className = 'card-container';
    sec.appendChild(cont);
  }
  return cont;
}

function cardHTML(it) {
  const img = it.image ? `<img src="${it.image}" alt="${it.title}">` : "";
  const subtitle = it.subtitle ? `<p>${it.subtitle}</p>` : "";
  const price = it.price ? `<div class="price">${it.price}</div>` : "";
  const tags = it.tags ? `<div class="tags">${it.tags}</div>` : "";
  const open = it.link ? `href="${it.link}" target="_blank" rel="noreferrer"` : `href="#!"`;
  return `
    <a class="card" ${open}>
      <div class="card-image">${img}</div>
      <div class="card-content">
        <h3>${it.title || ""}</h3>
        ${subtitle}
        <div class="meta">
          ${price}
          ${tags}
        </div>
      </div>
    </a>
  `;
}

export function renderSections() {
  const data = loadData();

  // 추천 여행지
  const destEl = ensureContainer('destinations'); // id="destinations"
  if(destEl){
    const list = data.recommended || [];
    destEl.innerHTML = list.length
      ? list.map(cardHTML).join("")
      : `<p class="empty">추천 여행지가 없습니다. 관리자에서 추가하세요.</p>`;
  }

  // 스페셜 패키지
  const packEl = ensureContainer('packages'); // id="packages" (HTML과 맞추세요)
  if(packEl){
    const list = data.special || [];
    packEl.innerHTML = list.length
      ? list.map(cardHTML).join("")
      : `<p class="empty">스페셜 패키지가 없습니다. 관리자에서 추가하세요.</p>`;
  }
}
