# T1 — 데이터레이어 read 확장 (wiki-stats.js)

- `sha256(str)` export (node:crypto) · `splitFrontmatter(content)→{frontmatter,body}` (frontmatter+body===content 무손실).
- `getDoc` 에 `sha256`(전체 파일)·`frontmatter`(raw)·`editBody`(frontmatter 뒤) 추가. `getActivity` 불변(smoke 동치 보존).
- read-only 불변: 이 파일은 여전히 쓰기 0. 검증: split 라운드트립 단위·기존 smoke 동치 유지.
