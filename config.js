// ─────────────────────────────────────────────
//  경품 설정 — 이 파일만 고치면 됩니다.
//
//  count : 쿠지 장수 (전부 더한 값이 격자의 총 장수)
//  image : images 폴더 안의 사진 (jpg, png, svg)
//  level : 연출 세기 1(약함) ~ 5(가장 화려함)
//
//  ※ 등급이나 장수를 바꾸면 진행 중이던 판은 새로 섞입니다.
// ─────────────────────────────────────────────
self.KUJI_CONFIG = {
  title: "💚🧡크리스마스💚🧡",

  prizes: [
    { grade: "A", count: 1,  name: "아로마테라피", image: "images/front", level: 5, color: "#f2b632" },
    { grade: "A", count: 1,  name: "홀인원", image: "images/front", level: 5, color: "#f2b632" },
    { grade: "A", count: 1,  name: "토닉", image: "images/front", level: 5, color: "#f2b632" },
    { grade: "B", count: 1,  name: "에르메스", image: "images/b.svg", level: 4, color: "#b9c4d0" },
    { grade: "B", count: 1,  name: "에드워드쉐프", image: "images/b.svg", level: 4, color: "#b9c4d0" },
    { grade: "C", count: 4,  name: "따뜻해", image: "images/c.svg", level: 3, color: "#d98a52" },
    { grade: "D", count: 1, name: "아이깨끗해", image: "images/d.svg", level: 2, color: "#5fb3a1" },
    { grade: "D", count: 1, name: "핸드크림", image: "images/d.svg", level: 2, color: "#5fb3a1" },
    { grade: "E", count: 4, name: "사탕", image: "images/e.svg", level: 1, color: "#7fa3d9" },
    { grade: "F", count: 2, name: "핸드타올", image: "images/front", level: 1, color: "#c08fc4" },
    { grade: "F", count: 1, name: "양말", image: "images/front", level: 1, color: "#c08fc4" },
    { grade: "F", count: 2, name: "블럭", image: "images/front", level: 1, color: "#c08fc4" },
    { grade: "F", count: 1, name: "볼마커", image: "images/front", level: 1, color: "#c08fc4" },
    { grade: "F", count: 1, name: "캔따개", image: "images/front", level: 1, color: "#c08fc4" },
  ],

  // 마지막 한 장을 뽑은 사람에게 추가로 주는 상
  lastOne: { name: "라스트원상 경품", image: "images/last.svg", level: 5, color: "#ff7f6b" },
};
