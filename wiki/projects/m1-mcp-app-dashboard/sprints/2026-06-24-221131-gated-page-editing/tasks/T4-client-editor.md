# T4 — 클라 에디터 UI (render-html.js · app-runtime.js · dashboard/list.js)

- render-html: itemBody opts.canWrite → `✎ 편집` 버튼(data-edit, appNav&&canWrite 만) + `renderItemEditHTML`(textarea
  data-edit-textarea·preview pane data-edit-preview·저장 data-edit-save·취소 data-edit-cancel·상태 data-edit-status) + `renderEditPreview` + CSS.
- app-runtime: mountApp canWrite 수신·frame.item 저장·enterEdit/renderEditFrame(디바운스 input→preview pane 만 갱신)/saveEdit/cancelEdit/dirty 가드·delegation(data-edit*).
- dashboard.js·list.js: probeCanWrite(app)→mountApp({…,canWrite}). 프로브=거부될 save(존재→true·throw→false).
