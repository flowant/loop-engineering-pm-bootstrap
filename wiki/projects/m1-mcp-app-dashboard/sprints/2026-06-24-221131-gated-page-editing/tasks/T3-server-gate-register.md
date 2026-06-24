# T3 — server.js status_page_save deny-by-default (G1)

- `allowWrite = process.env.ALLOW_WRITE === "1" && !isHttp`. allowWrite 일 때만 `registerTool("status_page_save", …)`.
- 안 켜면 tools/list 에 부재(읽기전용 안전 기본). 반환 {ok,bytesAfter,sha256After,committed}|{ok:false,reason}. gate(dist 없음)→reason:"gate".
- 버전 0.7.0→0.8.0·description·stderr 로그 갱신.
