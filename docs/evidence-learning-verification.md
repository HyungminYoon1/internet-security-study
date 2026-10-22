# 근거 중심 본문과 선택 부록 검증 — 2026-10-22

## 변경 범위와 입력

- **VERIFIED**: 사용자가 지정한 WEB LAB의 로컬 인계문 전체와 Git 추적 제외 상태, 두 저장소의 architecture/README·배포 설정·관련 콘텐츠 계약·결정 기록, 변경한 화면과 저작 경로를 확인했다. 인계문은 공개 저장소에 포함하지 않는다.
- **PARTIAL**: 두 저장소는 파일 목록을 확인한 뒤 이번 변경과 관련된 파일을 선택해 읽었다. 큰 저작 파일과 과거 검증 기록은 관련 구간을 검토했다. 디렉터리 전체를 전수 검토했다는 뜻이 아니다.
- **NOT_INSPECTED**: 원본 PDF 13개를 이번 작업에서 다시 읽지는 않았다. 기존 페이지 대응·비교 기록을 보존했다. 다른 20개 연결 앱의 구현, 실제 교수 답변·시험 정답표는 검토 범위 밖이다.
- 사용자 요청에 따라 기술 내용의 판단 기준은 공식 기술 근거로 두고, 교안 비교는 선택해서 여는 부록으로 옮겼다. 구조·저장 방식은 유지하며 문서 정책 변경을 D12에 기록했다.

## 구현과 보존

- 개념 설명·예제·회상 질문·활성 문항의 199개 텍스트 필드를 명시적인 before/after 원고로 수정했다. 교안의 오류를 지적하는 반복 문구 대신 원리·조건·버전과 올바른 판단을 직접 설명한다.
- 개념의 네 단계, 문제 피드백, 모의고사 결과에서 교안 비교 카드를 제거했다. 주차별 공식 참고 자료는 접어서 열 수 있으며, 학습 범위와 출처 화면에서 전체 자료를 찾을 수 있다.
- 별도 `#appendix`에서 기존 149개 비교 기록의 검색·필터·상세·페이지 대응을 유지했다. 이 수치는 확정 오류 건수가 아니다.
- 현재 OWASP Top 10:2025 분류를 본문에 반영했다. DES·SSL·IKEv1 등 과거 기술의 구조를 설명하는 사례는 해당 버전과 현재 권고를 구분한다.
- 변경 전 HEAD와 비교해 13개 주차의 원본 메타데이터, 페이지 대응, 149개 비교와 58개 과거 문항이 동일함을 확인했다. 활성 631문항의 ID·정답 ID·선택지 ID·유형·난도·family·개념 연결·출처 페이지도 유지했다. 기존 정답과 기록의 의미를 바꾸지 않는다.
- 로그인·동기화·DB·저장소·백업 코드와 데이터 형식은 변경하지 않았다. WEB LAB에는 비로그인 저장, 선택적 이메일 계정 동기화, 확인 후 기존 기록 가져오기와 실제 화면을 안내한다.

## 이번에 재확인한 기술 근거

아래 공식 문서의 관련 내용을 2026-10-22에 확인했다. 기존 631문항 전체의 모든 외부 출처를 새로 전수 감사했다는 뜻은 아니다.

| 항목 | 근거와 확인 범위 |
| --- | --- |
| 전자서명 | [NIST FIPS 186-5](https://csrc.nist.gov/pubs/fips/186-5/final): 서명 생성·검증 및 무결성·서명자 인증 |
| 대칭 암호 | [FIPS 197](https://csrc.nist.gov/pubs/fips/197/final), [철회된 FIPS 46-3](https://csrc.nist.gov/pubs/fips/46-3/final): AES와 역사적 DES의 구분 |
| 암호 인증 | [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html): 사용 맥락별 길이, 조합 규칙·근거 없는 정기 변경의 구분 |
| IKE·TLS | [RFC 7296](https://www.rfc-editor.org/rfc/rfc7296.html), [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446.html): IKEv2·TLS 1.3의 구조와 버전 조건 |
| 인증서 정책 | [RFC 3647](https://www.rfc-editor.org/rfc/rfc3647.html): CP와 CPS의 역할 |
| 파일 시스템 | [Linux inode(7)](https://man7.org/linux/man-pages/man7/inode.7.html): inode 메타데이터와 파일명 연결 |
| 웹 보안 | [OWASP Top 10:2025](https://top10.owasp.org/2025/), [SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html): 현재 공개 분류와 매개변수화된 쿼리 |
| 사고 대응 | [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final): 현재 사고 대응 지침과 과거 절차 모델의 구분 |
| 분석 도구 | [Microsoft Process Monitor](https://learn.microsoft.com/en-us/sysinternals/downloads/procmon): 파일·레지스트리·프로세스/스레드 활동 관찰 |

## 로컬 검증

- RED: 새 본문 검사와 OWASP 판 검사에서 구현 전 2개 실패, 보존 검사 1개 통과를 확인했다.
- Node 전체 **124/124 PASS**. 콘텐츠 스키마·기록 호환성·채점·동기화 관련 기존 회귀를 포함한다.
- 빌드 및 SDK 번들 재현성 PASS. 정적 검사 **39개 공개 파일·13주차·144개 개념·631문항·149개 비교 PASS**.
- Chromium **25/25 PASS**: 개념 네 단계와 연습·모의고사 해설의 비교 비노출, 참고 링크, 출처 화면, 부록 검색·필터·키보드·안전한 텍스트 출력, 320px 레이아웃 및 기존 학습/기록 흐름.
- 계정 브라우저 **9/9 PASS**. 이 검사는 로컬 테스트 어댑터를 이용한 회귀이며 실제 Neon 계정의 신규 가입·로그인·서버 동기화를 이번에 재검증했다는 뜻은 아니다.
- WEB LAB의 독립 연결 검사 PASS: 새 방문자의 비로그인 홈·계정 화면, 참고 자료를 펼친 개념 화면, 출처와 비교 상세를 펼친 부록, 갤러리 설명·검색·실제 미리보기·실행/소스 링크·320/390px·JavaScript 비활성 대체 링크.
- 실제 1440×1000 홈과 데스크톱/320px 개념·부록·소개창 캡처를 육안으로 확인했다. 캡처와 실행 보고서는 Git에서 제외되는 각 저장소의 `output/playwright` 아래에 보관한다.

로컬 검증과 원격 CI·공개 배포는 별개다.

## 원격 CI와 공개 배포

- **REMOTE_CI**: 구현 커밋 `12fdd387f9e95b0f0afdc5f21e73e0285fbfd522`, [Actions 39784093876](https://github.com/HyungminYoon1/internet-security-study/actions/runs/39784093876). Windows/Linux verify, package, deploy 모두 SUCCESS. Linux의 Chromium 및 계정 어댑터 브라우저 단계도 성공했다.
- **LIVE_FILES**: 공개 Pages의 39개 dist 파일 모두 HTTP 200이며 로컬 바이트와 일치했다. 배포 제어 파일도 포함하며 공개 파일을 생략하지 않았다.
- **LIVE_BROWSER**: 공개 앱에서 Chromium 전체 **25/25 PASS**, 처리되지 않은 pageerror 없음. 별도 연결 검사에서 비로그인 홈, 계정 화면, 공식 참고 자료, 독립 부록과 320px 레이아웃 PASS.
- **PREVIEW**: 성공한 공개 앱의 새 방문자 홈을 1440×1000 JPEG로 촬영해 WEB LAB 미리보기로 사용했다. 자동 시험은 격리 컨텍스트의 합성 로컬 기록을 사용하며 기존 방문자·서버 기록을 변경하지 않았다.
- **REPRODUCIBILITY**: part-1~4를 다시 실행한 13개 JSON의 SHA-256이 모두 동일하다. 다른 20개 WEB LAB 소개 객체와 20개 JPEG는 변경 전 기준과 동일하다.
- 이 결과 추가 커밋은 검증 문서만 변경한다. 검증한 앱의 dist 바이트를 변경하지 않으며 후속 커밋의 배포 상태는 해당 SHA의 Actions에서 확인한다.
