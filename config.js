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
    { grade: "융화", count: 1,  name: "샤워스티머", image: "images/융화상.png", level: 5, color: "#f2b632" },
    { grade: "스윙", count: 1,  name: "골프공", image: "images/스윙상.png", level: 5, color: "#f2b632" },
    { grade: "풍성", count: 1,  name: "헤어토닉", image: "images/풍성상.png", level: 5, color: "#f2b632" },
    { grade: "고소", count: 1, name: "뻥튀기", image: "images고소상.png", level: 5, color: "#f2b632" },
    { grade: "지우개", count: 1,  name: "때르메스&비누", image: "images/지우개상.png", level: 4, color: "#b9c4d0" },
    { grade: "한정", count: 1,  name: "신라면리미티드", image: "images/한정상.png", level: 4, color: "#b9c4d0" },
    { grade: "화", count: 4,  name: "핫팩", image: "images/화상.png", level: 3, color: "#d98a52" },
    { grade: "결백", count: 1, name: "아이깨끗해", image: "images/결백상.png", level: 2, color: "#5fb3a1" },
    { grade: "섬섬", count: 1, name: "핸드크림", image: "images/섬섬상.png", level: 2, color: "#5fb3a1" },
    { grade: "지압", count: 1, name: "경혈맵양말", image: "images/지압상.png", level: 1, color: "#7fa3d9" },
    { grade: "팩폭", count: 2, name: "마스크팩", image: "images/팩폭상.png", level: 1, color: "#7fa3d9" },
    { grade: "뽀송", count: 2, name: "핸드타올", image: "images/뽀송상.png", level: 1, color: "#c08fc4" },
    { grade: "발", count: 1, name: "양말", image: "images/발상.png", level: 1, color: "#c08fc4" },
    { grade: "건축", count: 2, name: "블럭", image: "images/건축상.png", level: 1, color: "#c08fc4" },
    { grade: "찜", count: 1, name: "볼마커", image: "images/찜상.png", level: 1, color: "#c08fc4" },
    { grade: "개봉", count: 1, name: "캔따개", image: "images/개봉상.png", level: 1, color: "#c08fc4" },
  ],

  // 마지막 한 장을 뽑은 사람에게 추가로 주는 상
  lastOne: { name: "라스트원상 경품", image: "images/라스트상.png", level: 5, color: "#ff7f6b" },
};
