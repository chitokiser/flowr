// src/sectionCMS.js
import { SECTION_KEYS, loadData, saveData, clearData } from "./sectionData.js";
import { renderSections } from "./sectionRender.js";

function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else e.setAttribute(k, v);
  }
  for (const c of (Array.isArray(children) ? children : [children])) {
    if (typeof c === "string") e.insertAdjacentHTML("beforeend", c);
    else if (c) e.appendChild(c);
  }
  return e;
}

export function mountCMS() {
  let db = loadData();
  let current = SECTION_KEYS[0].key;

  const panel = el("div", { class: "cms-panel", id: "cmsPanel", style: "display:none" });
  const toolbar = el("div", { class: "cms-toolbar" });
  const select = el("select");
  for (const s of SECTION_KEYS) select.appendChild(el("option", { value: s.key, text: s.label }));
  const filter = el("input", { type: "text", placeholder: "검색(제목/태그)" });
  const btnExport = el("button", { text: "내보내기" });
  const btnImport = el("button", { text: "불러오기" });
  const btnReset = el("button", { text: "초기화" });

  toolbar.append(select, filter, btnExport, btnImport);
  panel.appendChild(toolbar);

  // form
  const form = el("form", { class: "cms-form" });
  const title = el("input", { placeholder: "제목 (필수)" });
  const subtitle = el("input", { placeholder: "부제목" });
  const image = el("input", { placeholder: "이미지 URL (https://...)" });
  const price = el("input", { placeholder: "가격/문구 (예: ₩899,000~ / 3박4일)" });
  const tags = el("input", { placeholder: "태그 (쉼표 구분: 다낭,가족여행)" });
  const link = el("input", { placeholder: "링크 URL (상세 페이지)" });
  let editingId = null;

  const actions = el("div", { class: "cms-actions" }, [
    el("button", { type: "submit", text: "저장" }),
    el("button", { type: "button", text: "취소", id: "btnCancel" }),
  ]);

  form.append(
    el("label", {}, ["제목", title]),
    el("label", {}, ["부제목", subtitle]),
    el("label", {}, ["이미지", image]),
    el("label", {}, ["가격/문구", price]),
    el("label", {}, ["태그", tags]),
    el("label", {}, ["링크", link]),
    actions
  );
  panel.appendChild(form);

  // list
  const list = el("div", { class: "cms-list" });
  panel.appendChild(list);

  function refreshList() {
    const q = (filter.value || "").toLowerCase();
    const arr = db[current] || [];
    list.innerHTML = "";
    if (arr.length === 0) {
      list.innerHTML = `<p class="empty">아이템이 없습니다. 폼에서 추가하세요.</p>`;
      return;
    }
    for (const it of arr) {
      if (q) {
        const t = (it.title || "").toLowerCase();
        const tg = (it.tags || "").toLowerCase();
        if (!t.includes(q) && !tg.includes(q)) continue;
      }
      const card = el("div", { class: "cms-card" });
      if (it.image) card.appendChild(el("img", { src: it.image, alt: it.title }));
      card.appendChild(
        el("div", { class: "body" }, [
          el("div", { class: "title", text: it.title || "" }),
          it.subtitle ? el("div", { class: "subtitle", text: it.subtitle }) : "",
          el("div", { class: "meta" }, [
            it.price ? el("span", { class: "price", text: it.price }) : "",
            it.tags ? el("span", { class: "tags", text: it.tags }) : "",
          ]),
          el("div", { class: "row" }, [
            el("button", { text: "수정" }, []),
            el("button", { text: "삭제" }, []),
            it.link ? el("a", { href: it.link, target: "_blank", text: "열기" }) : "",
          ]),
        ])
      );
      const [btnEdit, btnDel] = card.querySelectorAll("button");
      btnEdit.onclick = () => {
        editingId = it.id;
        title.value = it.title || "";
        subtitle.value = it.subtitle || "";
        image.value = it.image || "";
        price.value = it.price || "";
        tags.value = it.tags || "";
        link.value = it.link || "";
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      btnDel.onclick = () => {
        if (!confirm("삭제할까요?")) return;
        db[current] = (db[current] || []).filter((x) => x.id !== it.id);
        saveData(db);
        refreshList();
        renderSections();
      };
      list.appendChild(card);
    }
  }

  function resetForm() {
    editingId = null;
    title.value = subtitle.value = image.value = price.value = tags.value = link.value = "";
  }

  form.onsubmit = (e) => {
    e.preventDefault();
    const item = {
      id: editingId || "it-" + Date.now(),
      title: title.value.trim(),
      subtitle: subtitle.value.trim(),
      image: image.value.trim(),
      price: price.value.trim(),
      tags: tags.value.trim(),
      link: link.value.trim(),
    };
    if (!item.title) {
      alert("제목은 필수입니다.");
      return;
    }
    const arr = db[current] ? [...db[current]] : [];
    const idx = arr.findIndex((x) => x.id === item.id);
    if (idx >= 0) arr[idx] = item;
    else arr.unshift(item);
    db[current] = arr;
    saveData(db);
    resetForm();
    refreshList();
    renderSections();
  };

  select.onchange = () => {
    current = select.value;
    refreshList();
  };
  filter.oninput = () => refreshList();

  btnExport.onclick = () => {
    const raw = JSON.stringify(db, null, 2);
    navigator.clipboard.writeText(raw).then(
      () => alert("클립보드로 내보냈습니다."),
      () => {
        console.log(raw);
        alert("클립보드 복사 실패. 콘솔에서 확인하세요.");
      }
    );
  };
  btnImport.onclick = () => {
    const raw = prompt("전체 데이터(JSON)를 붙여넣으세요.");
    if (!raw) return;
    try {
      db = JSON.parse(raw);
      saveData(db);
      refreshList();
      renderSections();
      alert("불러왔습니다.");
    } catch (e) {
      alert("JSON 파싱 실패: " + e.message);
    }
  };
  btnReset.onclick = () => {
    if (!confirm("모든 데이터를 초기화할까요?")) return;
    clearData();
    db = loadData();
    refreshList();
    renderSections();
  };

  document.body.appendChild(panel);

  // 토글 버튼
  const toggle = document.createElement("button");
  toggle.className = "cms-toggle";
  toggle.textContent = "관리자(데이터 입력)";
  toggle.onclick = () => {
    const show = panel.style.display === "none";
    panel.style.display = show ? "block" : "none";
    toggle.textContent = show ? "고객 보기로 전환" : "관리자(데이터 입력)";
  };
  document.body.appendChild(toggle);

  refreshList();
}
