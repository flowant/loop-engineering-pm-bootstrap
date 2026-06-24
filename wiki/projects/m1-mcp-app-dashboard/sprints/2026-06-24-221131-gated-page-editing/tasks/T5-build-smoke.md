# T5 — 빌드(vite) + smoke 갱신·검증

- npm run build(데이터 산출물 + UI 번들 2). 
- smoke 신설: A(gate OFF=4도구·status_page_save 부재) · F(gate ON env ALLOW_WRITE=1 별도 spawn=5도구·라운드트립 무손실·
  conflict 거부·path 거부·G3 frontmatter 권위·audit) · 단위(splitFrontmatter 라운드트립·sha256·git args add-A 부재) ·
  C(번들 #15 흔적) · B(http 읽기전용=data-edit 부재). 검증 임시파일 .smoke-write-probe.md 생성·finally 삭제.
- 전부 PASS. 가짜 PASS 금지.
