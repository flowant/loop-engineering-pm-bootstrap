# T4 — retro + build-skill dogfood 판정

**checkpoint**: C7. **op**: retro + skill(프로세스).

**할 일**:
- **목표 달성 검증**: status_dashboard·status_list 가 `_meta.ui.resourceUri` 선언 + resources/read HTML(통계·`<svg`) 실측. smoke 전부 PASS. 정직: "열린다"(호스트 iframe 렌더)는 **서버에서 확인 불가** → "서버는 UI 리소스를 올바르게 노출"까지만 주장, 실렌더는 사용자 확인 영역 명시.
- **build-skill 판정**: build 3회차. skill 은 #9 에 이미 생성됨 → 이번은 **dogfood**(skill 절차대로 빌드했나) + ext-apps App 케이스가 skill 절차(현재 "선택 뷰 = 로컬 HTTP")를 넘는지 → **§6-5 갱신**(뷰/전송 모드에 "UI 리소스(ext-apps App)" 추가) 여부 판정.
- **매뉴얼 갭**: G15(뷰/전송 모드 선택 기준) 진전 — 이번 (A) ext-apps App 채택이 "Claude Desktop 에서 열림"이라는 명확한 선택 기준을 줌. 갭 갱신 기록.
- **진화**: build-skill 갱신(필요시) + [[index]].

**완료조건**: retro 종합 검증·평가 + skill dogfood/갱신 판정 기록(정직).
