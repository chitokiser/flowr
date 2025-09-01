// src/sectionData.js
export const SECTION_KEYS = [
  { key: "recommended", label: "추천 여행지" },
  { key: "special", label: "스페셜 패키지" },
];

export const DEFAULT_DATA = {
  recommended: [
    // 예시:
    // { id: "it-1", title: "다낭 3박4일", subtitle: "스파+호이안 야경", image: "https://picsum.photos/600/400?1", price: "₩899,000~", tags: "다낭,가족여행", link: "#" }
  ],
  special: [
    // 예시:
    // { id: "it-2", title: "나트랑 호핑투어", subtitle: "스노클링/씨푸드", image: "https://picsum.photos/600/400?2", price: "₩129,000~", tags: "나트랑,호핑", link: "#" }
  ],
};

const LS_KEY = "flower_travel_sections_v1";

export function loadData() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return structuredClone(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_DATA), ...parsed };
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearData() {
  localStorage.removeItem(LS_KEY);
}
