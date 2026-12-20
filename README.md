# 🏛️ 3D 디지털 독도 전시관 — (사)영토지킴이 독도사랑회 의왕지회

라이브: https://henry88587113-tech.github.io/dokdo-uiwang-exhibit-3d/

독도 행사(여행·미니게임형) 페이지와 별도로 운영하는 **전시회 전용 3D 대여 공간**입니다. Three.js로 만든 밝은 박물관 홀에서 자유롭게 걸어 다니며 4개 전시 구역과 중앙 대형 LED 스크린(유튜브)을 관람하고, 명예 관람 인증서(PNG/인쇄)와 방명록을 남길 수 있습니다.

## 구성
- **중앙 메인 홀 + 초대형 LED 스크린**: 유튜브 썸네일/안내 + `▶ 영상 재생` → 클릭 시 16:9 `youtube-nocookie.com` 시네마 모달. 관리자가 URL 1줄로 영상 교체.
- **4개 전시 구역**
  1. 📜 독도 역사관 — 8개 타임라인 패널(512 이사부 ~ 1900 칙령 41호 ~ 1906 심흥택 보고 ~ 1946 SCAPIN-677 ~ 1954 ~ 1982 ~ 2010), 클릭 시 확대 해설 카드
  2. 🌊 생태·지리관 — 동도·서도, 등대, 촛대바위, 독도 강치, 괭이갈매기와 식물, 아리랑 3호 위성 사진
  3. 🤝 의왕지회 활동 갤러리 — 2022 출범 · 2025 회원 41명 독도 탐방 · 2025/2026 찾아가는 독도 디지털 체험관 · 의왕시 독도수호 최우수지자체 수상 · 장학금 전달식 (공식 로고·사진은 무단 복제하지 않고 `승인본 교체` 슬롯으로만 반영)
  4. 🎓 명예 관람 인증서 & 방명록 존 — 인증서 PNG/인쇄, 응원 방명록(로컬 저장) + 라이브 보드
- **전용 관리자 `#/admin`**: 유튜브 URL 교체(자동 ID 추출), 승인본 로고·사진 업로드 슬롯(2MB 제한·로컬 저장), 관람 통계(샘플 24명 + `샘플 데이터` 배지), 방명록 관리, 엑셀(`.xlsx`) 6시트 내보내기
- **공통**: 헤더 1280px 한 줄 정렬, 7개국어(KO·EN·JA·ZH·VI·ID·ES), PWA(`manifest.webmanifest` + `sw.js` network-first), `notranslate` 봉인, `ⓘ 출처` 모달
- **히스토리 라우트**: `#/` · `#/exhibit` · `#/exhibit?zone=history` · `#/video` · `#/guestbook` · `#/certificate` · `#/admin`

## 리소스
- Three.js r160 (`js/vendor/three.module.min.js`), SheetJS (`js/vendor/xlsx.full.min.js`)
- 실사 사진: Wikimedia Commons의 CC BY-SA / KOGL(공공누리 제1유형) / Public Domain 자료 24장 (`assets/photos/`). 자세한 출처는 사이트 `ⓘ 출처` 모달.
- 3D 공간·조명·바닥·나침반·LED 스크린 UI 그래픽은 코드로 직접 생성.

## 로컬 실행
```
python3 -m http.server 8787
# http://127.0.0.1:8787/
```

## 캐시 버전
모든 CSS/JS `?v=20261220-err1`, 서비스워커 `dokdo-exhibit-v1-2026-12-20-v1` (network-first).
