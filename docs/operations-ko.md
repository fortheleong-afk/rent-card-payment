# Divercity Pay 운영 가이드

2026년 11월 22일 기준. 신청은 테스트용이며 결제와 지급은 시뮬레이터로 처리한다.

## 환경과 배포

1. Preview용 Supabase에는 가상 사용자와 계약서만 넣는다. Vercel Preview의 두 공개 Supabase 환경변수와 `PRODUCTION_SUPABASE_URL`을 설정한다. Preview 빌드는 운영과 같은 프로젝트 URL을 거부한다.
2. [README의 DB 순서](../README.md#데이터베이스-변경)로 빈 테스트 프로젝트를 구성한다. CI는 별도 PostgreSQL에서 전체 마이그레이션과 초안·검토·주문 회귀를 실행한다. 실제 Supabase의 Auth와 Storage는 가상 계정으로 추가 검증한다.
3. 신규 배포 전에 Preview에서 임차인·다른 임차인·관리자 계정을 각각 사용해 조회 범위를 확인한다. 관리자 TOTP 등록 및 재로그인, 소유자의 계약서 미리보기·다운로드, 타인 접근 차단, 만료 링크 재발급을 점검한다.
4. 운영 전환 시 웹과 SQL 버전을 맞춘다. `009–011`은 이전 웹 코드의 일부 조회와 쓰기를 차단한다. 운영 전환 전에 인증 연락 수단, 관리자 권한 복구 담당자, DB 백업과 계약서 백업을 확인한다. 변경 시간에 DB 적용과 웹 배포를 연이어 진행한다. Vercel 롤백은 SQL도 호환되게 복구할 절차와 함께 판단한다. [Vercel 배포 환경](https://vercel.com/docs/deployments/environments) · [Vercel 롤백](https://vercel.com/docs/instant-rollback)

## 관리자 접근 및 계정 복구

- 운영자는 개별 계정에 인증 앱을 등록하고 복구 연락 수단을 확인한다. 업무 종료·역할 변경 시 역할과 세션을 회수한다. 실사용자 정보를 받기 전에 공유 시연 계정의 권한을 회수한다.
- `/admin/operations`에서는 최근 상세 조회와 계약서 링크 발급을 확인할 수 있다. 링크 발급 시각은 파일 열람을 허용한 시각이다. 서명 URL·원본 계약서·전체 계좌번호는 채팅, 화면 공유 자료, 오류 로그에 남기지 않는다.
- Supabase Auth에서 서비스 도메인, `/login/recovery/update` 허용 리디렉션, Custom SMTP 발신자를 설정한다. 실고객 접수 전 가입 확인 메일과 재설정 메일을 수신 가능한 QA 주소로 시험한다. 링크를 처음 열었을 때와 만료·재사용했을 때를 각각 확인한다. 발신 도메인의 SPF/DKIM 및 429 제한을 함께 점검한다. [Supabase Auth SMTP](https://supabase.com/docs/guides/auth/auth-smtp)

## 접수와 리뷰 이메일

- 운영자는 `/admin/operations`에서 신규·보완 제출을 잠시 중지할 수 있다. DB에서 새 제출을 막으므로 저장해 둔 초안과 이전 신청은 조회할 수 있다. 중지 사유, 시작 시각, 담당자, 다음 안내 시각을 운영 기록에 남긴다. 재개 전에 가상 신청 한 건의 제출 기록과 알림을 확인한다.
- 48시간 초과 미처리 건, 제출·파일 링크 오류 보고, 이메일 대기·실패, 계약서 보관량이 운영 화면에 표시된다. 외부 가동 상태 확인 도구는 개인정보를 반환하지 않는 `/api/health`를 호출하고 503을 담당자에게 알리도록 지정한다.
- Vercel은 매일 00시 UTC(한국 오전 9시대)에 `/api/operations/review-mail`을 예약 호출한다. 한 번에 최대 5건을 처리하는 시제품 일정이다. 실패한 발송은 다음 예약 또는 인증된 수동 호출 때 재시도한다.
- QA 발송은 검증된 발신 주소, `REVIEW_MAIL_FROM`, `REVIEW_MAIL_SITE_URL`, `RESEND_API_KEY`, 서버 전용 `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`이 필요하다. 운영 마이그레이션을 적용한 뒤 SQL 편집기에서 아래 설정을 실행한다. UUID는 메일을 직접 받을 수 있는 테스트 계정의 Auth 사용자 ID로 바꾼다.

  ```sql
  update divercity_private.operating_settings
  set email_updates = false, qa_mail_user_id = '<QA 사용자 UUID>'::uuid
  where singleton;
  ```

- Vercel에서 `REVIEW_MAIL_SCOPE=qa`, `REVIEW_MAIL_ENABLED=true`를 설정해 배포하고 QA 계정의 신청을 심사한다. 해당 신청의 대기열 생성, 예약 처리, 발송사 접수, 실제 받은편지함의 신청 링크를 차례로 확인한다. 다른 계정의 대기 건은 QA 실행에서 시도 횟수를 소비하지 않는다.
- 시험을 종료할 때는 `qa_mail_user_id=null`, `email_updates=false`를 함께 저장하고 Vercel 발신을 비활성화한다. 전체 회원 발송은 별도 출시 결정 후 `qa_mail_user_id=null`, `email_updates=true`, `REVIEW_MAIL_SCOPE=all`이 모두 맞을 때 시작한다. 이전 대기 메일이 있으면 먼저 발송 대상을 검토한다. [Resend 이메일 API](https://resend.com/docs/api-reference/emails/send-email) · [Vercel Cron](https://vercel.com/docs/cron-jobs/manage-cron-jobs)

## 개인정보 보관과 삭제 요청

| 자료 | 현재 경로 | 운영 기준을 확정할 항목 |
|---|---|---|
| 계정과 연락처 | Supabase Auth 및 프로필 | 서비스 제공 종료일과 계정 삭제 처리 담당자 |
| 미제출 초안 | 본인이 폐기 가능 | 장기간 미사용 초안의 알림과 만료 기간 |
| 제출·취소·반려된 신청과 기존 계약서 | 신청 상세 및 이전 제출본 보관 | 분쟁·세무 등 보존 근거, 파일과 이력 각각의 보관 기간 |
| 미연결 계약서 | 관리자 파일 점검 | 7일 이상 된 파일의 점검과 정리 결과 기록 |
| 접근·오류 기록 및 백업 | 관리자 운영 화면, 별도 백업 계획 | 접근 제한, 보관 기간, 암호화와 폐기 책임 |

담당자는 계정 이메일과 신청번호로 삭제 요청을 접수하고, 본인 여부와 보존 사유를 확인한다. 삭제할 DB 레코드와 Storage 경로, 삭제가 보류되는 항목과 근거를 기록한다. 실제 파일 파기는 Storage API로 수행하고 DB 참조와 백업에서의 잔존 기간까지 확인한다. 사용한 개인정보 처리 근거, 실제 저장 지역과 수탁자, 보관 시점을 국·영문 개인정보 처리방침에 반영한다. 약관에 동의한 버전과 시각은 계정별로 저장된다. 개인정보 처리방침 고지와 별도 동의 항목은 실제 수집 근거에 따라 확정한다. [개인정보위 작성지침](https://www.privacy.go.kr/front/bbs/bbsView.do?bbsNo=BBSMSTR_000000000049&bbscttNo=20885) · [개인정보 보호법 제21조](https://www.law.go.kr/lsLawLinkInfo.do?chrClsCd=010202&lsJoLnkSeq=1020398651)

## DB와 첨부파일 복구 훈련

1. 격리된 테스트 환경에 가상 신청·계약서 한 건을 만든다. 신청번호, 계약서 경로와 체크섬, 상태 이력 수, 백업 시각을 기록한다.
2. 프로젝트의 DB 백업을 확보하고 비공개 `contract-documents`의 파일 원본을 별도 암호화 위치에 복사한다. 대상 경로와 메타데이터 목록을 함께 남긴다. DB 백업에는 Storage 원본 파일이 포함되지 않는다.
3. 새 격리 프로젝트에 DB를 복구하고 원래 경로에 파일을 복원한다. 원본과 체크섬이 일치하는지 확인한다. 관리자와 신청자가 복구된 상세·계약서·이력을 볼 수 있는지, 다른 임차인의 접근이 거부되는지 점검한다.
   - 샘플 회귀 검증은 PostgreSQL 서버 도구와 OpenSSL이 설치된 환경에서 `bash scripts/recovery/run.sh`로 재실행한다. GitHub 검증에서도 같은 절차를 실행한다. 임시 소켓·임시 DB에서 신청과 계약서 원본 바이트, 상태 이력, 권한, QA 대상 제한을 검사한다.
   - 2026-12-03 운영 프로젝트 백업 화면에는 Free 플랜에서 예약 백업을 제공하지 않는다고 표시됐다. 운영 복구를 검증하려면 백업 보관 방법과 접근이 제한된 복원용 프로젝트를 지정해야 한다. DB 백업에 Storage 파일 본문은 포함되지 않으므로 파일 원본도 함께 보관한다. [Supabase 백업 범위](https://supabase.com/docs/guides/platform/backups)

4. 복구 시간과 빠진 자료를 기록하고, 운영에 사용할 백업 주기와 복구 목표 시간을 정한다. [Supabase DB 백업](https://supabase.com/docs/guides/platform/backups) · [Storage 원본 복사](https://supabase.com/docs/guides/storage/management/download-objects)

## 월세 75만 원 지급 실패 연습

| 상황 | 운영자 조치 | 이용자에게 전달할 내용 |
|---|---|---|
| 결제 승인, 지급 결과 대기 | 하나의 신청번호로 결제와 지급 기록을 대조한다. 마지막 지급 결과와 확인 예정 시간을 기록한다. | 결제 상태, 지급 확인 중이라는 안내, 다음 회신 시각 |
| 결제 승인, 지급 실패 확인 | 실패 유형과 수취 계좌를 검토한다. 지급 재시도 또는 결제 취소 판단을 담당자가 기록한다. | 필요한 자료가 있는지, 다음 조치 및 예상 안내 시각 |
| 지급 완료 기록 확인 | 금액과 거래 참조번호를 대조하고 실제 완료 여부를 확인한다. | 확인된 지급 상태와 문의 번호 |

훈련에는 가상 월세 750,000원과 테스트 이용료 0원을 사용한다. 운영 비용표는 월세, 이용자 청구액, 임대인 지급액, 회사 부담액, 지급예정일 항목으로 관리하고 실제 요율·비용·환불 책임은 계약 확정 후 입력한다.

## 출시 전 확인 기록

- PostgreSQL 격리 테스트로 제출 재시도, 보완 전후 상태와 심사 이력, 관리자 권한, 계좌번호 컬럼 제한, 파일 접근 정책, 메일 대기열과 테스트 결제·지급 전이를 검증한다.
- 브라우저에서 가상 계정으로 iOS Safari와 Android Chrome의 파일 선택, 날짜 입력, 통신 중단·복구, 계약서 열기와 다운로드를 시험한다. 같은 신청을 두 창에서 수정·심사할 때 최신 이력과 충돌 안내를 확인한다.
- 운영 프로젝트에서는 별도 Auth·Storage 검증, 메일 실수신, 관리자 인증 앱 등록, 호스팅 권한과 알림 수신, DB 및 파일 복원 시험을 기록한 뒤 실제 신청을 받는다.

운영 Storage의 합성 파일 왕복 검증은 테스트 전용 계정 정보가 담긴 로컬 환경에서 `node --env-file=.env.local --env-file=.env.demo.local scripts/recovery/check-storage.cjs`로 실행한다. 해당 계정의 편집 가능한 초안 경로에 매번 고유한 샘플 이미지를 만들고, 다운로드한 바이트로 같은 경로에 복원해 서명 링크에서 해시를 대조한 후 샘플을 정리한다. 초안이 없으면 테스트용으로 열어 사용하고 실행 후 정리한다.
