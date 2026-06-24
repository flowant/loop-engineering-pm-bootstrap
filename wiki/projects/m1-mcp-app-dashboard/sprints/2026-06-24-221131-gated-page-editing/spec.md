# spec — sprint #15: 게이트된 편집(에딧 버튼 + md/다이어그램 저장)

> spec-first(코드 SSoT). 이 sprint 은 **read-only invariant 를 처음으로 쓰기로 확장**한다.
> 안전 최우선 = m1 의 **deny-by-default 게이트**를 그대로 따른다. 정본 = `CLAUDE.md` §0.1·§6(build)·§10(정직).
> 누적 계약(불변): #14 spec(차트·집계 동치) 위에 **쓰기 한 점**만 더한다. 읽기 도구 4개·데이터레이어 read-only 불변.

## 1. 무엇을 빌드 (이번 델타)
1. **쓰기 도구 `status_page_save({ref, body, baseSha256, commit?})`** — m1 게이트 6점(G1~G4·G6).
2. **클라이언트 App 편집 UI** — canWrite 프로브 · `✎ 편집` 버튼 · textarea(body) · 라이브 미리보기 · dirty 가드 · 저장.
3. **읽기전용 보존** — `ALLOW_WRITE` 안 켜면 도구·에딧 버튼 0(완전 읽기전용, 기존 읽기 동작과 동일).

## 2. 데이터레이어 계약 (read 확장 — wiki-stats.js 는 read-only 불변)
쓰기는 **별도 모듈 `src/save.js`** 가 전담(wiki-stats.js 의 read-only 불변을 깨지 않음 — 정직).

| 함수 | 위치 | 시그니처 | 불변 |
|---|---|---|---|
| `sha256(str)` | wiki-stats.js | `string→64 hex` | 순수(node:crypto) |
| `splitFrontmatter(content)` | wiki-stats.js | `→{frontmatter, body}` (`frontmatter+body===content` **무손실**) | 순수 |
| `getDoc(repoRoot, ref)` | wiki-stats.js | 기존 + **`sha256`(전체 파일)·`frontmatter`(raw)·`editBody`(frontmatter 뒤)** | read-only·`frontmatter+editBody===body` |
| `savePage(repoRoot, {ref,body,baseSha256,commit})` | **save.js** | `→{ok,bytesAfter,sha256After,committed}` \| `{ok:false,reason}` | **유일한 writer**(writeFileSync 로컬·LLM 0·네트워크 0) |
| `buildGitAddArgs(repoRoot,rel)` / `buildGitCommitArgs(repoRoot,rel,msg)` | save.js | `→string[]` | 순수(explicit pathspec·**`-A` 없음**) |

- `getActivity` **불변**(기존 smoke 동치 보존) — edit 필드는 `getDoc` 에서만 합성.
- 데이터레이어 read 함수(computeWikiStats·list*·집계)는 **여전히 쓰기 0**. `savePage` 만 쓴다.

## 3. 쓰기 도구 게이트 (m1 미러 — G1~G4·G6)
- **G1 deny-by-default 등록**: `process.env.ALLOW_WRITE === "1"` **그리고 stdio 전송**일 때만 `registerTool` →
  안 켜면 `tools/list` 에 **아예 없음**(읽기전용 안전 기본). `--http` 모드선 절대 등록 안 함(write 는 stdio 전용).
- **G2 경로 confine**: `resolveDoc`(렉시컬 confine) + **`realpathSync` 심링크 확인**(wiki/ 밖·심링크 탈출·`..`·
  비-`.md` 거부) → `reason:"path"`. 기존 파일만 편집(새 파일 생성 없음 — resolveDoc 가 존재 파일만 반환).
- **G3 frontmatter 서버 권위**: 클라는 **body(editBody)만** 보냄 → 서버가 **디스크의 frontmatter 를 verbatim
  재부착**(`splitFrontmatter(현재파일).frontmatter + 클라body`). 클라가 보낸 body 안에 가짜 `---`가 있어도
  authoritative frontmatter(첫 블록)는 디스크 것 → 가짜는 body 로 흡수(주입 무효).
- **G4 sha256 낙관 동시성**: `baseSha256`(로드 시 파일 sha) != 현재 디스크 sha → `reason:"conflict"`(쓰기 전 거부).
  `getDoc.sha256` 가 base 출처. (불일치·빈 base 모두 conflict — 안전.)
- **G6 git + audit**: 성공 시 `dist/save-audit.jsonl` 에 한 줄(JSONL: ref·rel·baseSha256·sha256After·bytesAfter·
  committed·ts). `commit:true` 일 때만 **변경 파일만 explicit pathspec** 커밋(`git add -- <path>` · `git commit -m … -- <path>`,
  **`git add -A` 절대 금지**). **기본 `commit:false`**(데모 commit 스팸·smoke 히스토리 오염 방지). audit 는 commit 무관 항상.
- 반환: `{ok:true, bytesAfter, sha256After, committed}` 또는 `{ok:false, reason:"conflict"|"path"|"gate"}`.
  `gate` = 빌드 산출물(dist) 없음. **가짜 ok 금지**(§10) — 실제 거부돼야 ok:false.

## 4. 빌드 게이트 (불변 — #8 이래)
`npm run build` → `dist/wiki-stats.json`(데이터 게이트 마커) + `dist/<app>.html`(UI 번들). 산출물 없으면 도구 isError/게이트.

## 5. 클라이언트 App 편집 UI
- **canWrite 프로브**: connect 후, 의도적으로 거부될 save 호출(`ref:"___canwrite_probe___"` → resolveDoc null →
  `reason:"path"`, **실파일 0 위험**). 도구 존재(결과 반환)=writable · 도구 없음(throw)=read-only. canWrite 일 때만 에딧.
- 문서 뷰어에 **`✎ 편집` 버튼**(canWrite 일 때만) → in-place **textarea(editBody)** + **라이브 미리보기**
  (md-render 재사용, mermaid 포함, 디바운스 렌더 — textarea 포커스 잃지 않게 preview pane 만 갱신). frontmatter
  편집 안 함(서버 권위 — 안내 표시). 미리보기 = `renderMarkdown(frontmatter + editText)`.
- **저장** → `status_page_save` → 성공 시 status_item 재조회(새 sha 로드)·뷰 복귀 · 실패 시 `reason` 표시.
- **dirty 가드**: editText != 원본 editBody 이면 dirty. 미저장 dirty 상태로 나가기(뒤로·네비) 전 confirm.
- **읽기전용 보존**: 번들엔 에딧 코드가 있으나 **canWrite 가 false(프로브 실패)면 에딧 affordance 0**(런타임 inert).
  `--http` 뷰는 write 도구가 없어 항상 읽기전용(에딧 버튼 미렌더).

## 6. smoke 게이트 (= 코드의 lint — 전부 PASS, 가짜 PASS 금지)
- **A(gate OFF, stdio·ALLOW_WRITE 미설정)**: tools/list = **4개**, `status_page_save` **부재**(읽기전용 기본). (기존 A 유지.)
- **F(gate ON, stdio·env ALLOW_WRITE=1)**: 별도 클라 spawn.
  - F1 tools/list = **5개**, `status_page_save` 포함.
  - F2 `getDoc` 가 `sha256`(64 hex)·`frontmatter`·`editBody` 반환, `frontmatter+editBody===body`(split 무손실).
  - F3 **라운드트립 무손실**: save(body=editBody, baseSha=현재 sha) → ok:true, **파일 sha 불변**(byte-동일).
  - F4 **실제 편집**: save(수정 body) → ok:true, 재조회 editBody==수정본, bytesAfter 일치. (정리: 원본 복원.)
  - F5 **conflict 거부(negative)**: 잘못된 baseSha → `ok:false reason:"conflict"`, 파일 불변.
  - F6 **path 거부(negative)**: `../` 탈출 ref → `ok:false reason:"path"`, 쓰기 0.
  - F7 **G3 frontmatter 권위**: body 에 가짜 `---name:HACKED---` 주입 → 디스크 frontmatter 보존(파싱 name 불변).
  - F8 **audit**: 성공 save 후 `dist/save-audit.jsonl` 마지막 줄에 ref·sha256After.
  - 검증용 임시 파일 = `wiki/projects/m1-mcp-app-dashboard/.smoke-write-probe.md`(카운트 미집계 위치·smoke 가
    생성·`finally` 삭제·git 미추적). 실제 위키 파일 무변경.
- **단위(node, 브라우저 없이)**: `splitFrontmatter` 라운드트립(frontmatter 유/무) · `sha256` 결정론 ·
  **git args = explicit pathspec(`--`·rel 포함·`-A`/`.` **부재**)**.
- **C(번들 #15 흔적)**: dashboard·list 번들에 `status_page_save`·`data-edit`·`data-edit-save`·`data-edit-textarea` 흔적.
- **B(http 읽기전용)**: GET /item 본문에 `data-edit` **부재**(write 도구 없음 → 에딧 affordance 0).

## 7. verify_command (정적 grep + build + smoke)
```
cd services/m1-mcp-app-dashboard
# (1) 데이터레이어 read 순수성(LLM/네트워크 0) — wiki-stats.js
! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' src/wiki-stats.js
# (2) writer 는 네트워크/LLM 0(로컬 writeFileSync·git 로컬만)
! grep -rEi 'anthropic|openai|claude|fetch\(|https?://|api[_-]?key' src/save.js
# (3) explicit pathspec — git 인자에 -A 리터럴 없음(명시 경로만). **코드 형태(따옴표 친 "-A")** 로 매칭 —
#     주석의 규칙 설명("git add -A 금지")을 오탐하지 않게(§10 verify-grep 정밀 함정). 권위 검증은 smoke U 단위.
! grep -nE "[\"']-A[\"']" src/save.js
# (4) 번들 외부 리소스 참조 0
! grep -nE '(src|href)=["'"'"']https?://' dist/dashboard.html dist/list.html
# (5) 빌드 + smoke
npm run build && test -f dist/wiki-stats.json && npm run smoke
```

## 8. 정직 경계(§10)
- 게이트 negative(conflict·path·gate)·gate OFF=도구0 을 **실제로 실측**(거부/부재 확인). 가짜 ok·게이트 우회 0.
- 저장 라운드트립 무손실(저장 body==재로드 body·frontmatter 보존). 데이터레이어 read 는 쓰기 0 유지.
- **commit:true(git) 경로**: smoke 는 commit:false 로만 검증(히스토리 오염 방지) → git 커밋을 **만들지 않음**.
  G6 의 explicit-pathspec 불변은 `buildGit*Args` **순수 단위검증**(add -A 부재)으로 증명 + audit 로그 실측.
  "git 커밋이 실제로 돈다"는 **사용자 수동 영역**(commit:true 옵션) — smoke 가 주장하지 않음(정직 경계).
- App iframe 실렌더("열림")·실제 클릭/편집은 #10~#14 계승 = **사용자 확인 영역**. 서버는 도구·UI 리소스 노출까지 실측.
