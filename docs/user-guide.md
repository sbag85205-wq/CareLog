# CareLog 사용 가이드

[← README로 돌아가기](../README.md)

모든 화면은 실제 공개 사이트 <https://carelog-public.vercel.app> 에서 **로그인 없는 체험 세션**으로 기능을 직접 사용하며 캡처했습니다(2026-11-29, 가상 데이터).
공유·보호자·의료진 화면은 존재하지 않는 도메인(`carelog.invalid`)의 **임시 가상 계정**으로 캡처한 뒤 계정과 기록을 삭제했습니다.
PC는 1366×900, 모바일은 390×844(2배 해상도)입니다.

## 목차

- [접속과 체험](#접속과-체험)
- [홈](#홈)
- [나의 약 기록 — 찾기](#나의-약-기록--찾기)
- [약 등록](#약-등록)
- [약 상세와 식약처 정보](#약-상세와-식약처-정보)
- [내 몸의 반응](#내-몸의-반응)
- [내 컨디션 관리](#내-컨디션-관리)
- [함께 보기 · 보호자 · 의료진](#함께-보기--보호자--의료진)
- [진료 준비](#진료-준비)
- [모바일 화면](#모바일-화면)

---

## 접속과 체험

| 첫 화면 (구름이 소개) | 마지막 단계 · 체험 시작하기 | 환자 로그인 화면 |
| --- | --- | --- |
| ![구름이 소개](screenshots/desktop/start-intro.webp) | ![체험 시작하기](screenshots/desktop/start-begin-trial.webp) | ![로그인](screenshots/desktop/login.webp) |

1. 주소로 들어오면 `/start`의 4단계 소개가 나옵니다. **다음**으로 넘기거나 **건너뛰기**를 누릅니다.
2. **체험 시작하기**를 누르면 방문자 전용 체험 기록장(가상 예시 기록 포함)이 만들어지고 홈으로 이동합니다.
3. 같은 브라우저로 다시 오면 **이어서 체험하기** 또는 **처음부터 새로 시작하기**를 고를 수 있습니다.
4. 병원에서 받은 아이디가 있으면 시작 화면의 **로그인 화면으로**를 누릅니다. 로그인 화면에서는 **로그인 없이 체험하기**로 다시 돌아올 수 있습니다.

| 체험 중 '로그인 화면으로' 확인 | 체험 종료 후 로그인 화면 |
| --- | --- |
| ![확인](screenshots/desktop/trial-to-login-confirm.webp) | ![종료 안내](screenshots/desktop/login-after-trial-ended.webp) |

- 체험 중에는 맨 위 초록 띠에 자동 삭제 시각과 **로그인 화면으로 · 체험 끝내기** 버튼이 있습니다.
- 두 버튼 모두 확인 후 **체험 기록을 즉시 삭제**하고 세션을 끝냅니다. '로그인 화면으로'는 로그인 화면에 "체험을 끝냈어요. 체험에서 남긴 가상 기록은 모두 지워졌어요."를 한 번 보여 줍니다.
- 아이디·비밀번호 칸은 자동으로 채워지지 않습니다.

## 홈

![홈](screenshots/desktop/home.webp)

| 히어로 · 다음 진료 카드 | 복용 체크 전 → 후 |
| --- | --- |
| ![다음 진료 카드](screenshots/desktop/home-next-visit-card.webp) | ![전](screenshots/desktop/home-intake-check-before.webp) ![후](screenshots/desktop/home-intake-check-after.webp) |

- **나의 기록장**: 등록한 약 수 · 남긴 경험 수 · 마지막 기록일.
- **다음 진료 카드**: 날짜(크게) · 시간 · "병원 진료과 진료가 N일 남았어요." 누르면 진료 준비로 이동. 일정이 없거나 지났으면 '다음 진료 일정을 등록해 보세요' + **일정 등록**(진료 준비에서 입력 창이 바로 열림).
- **요약 4칸**: 지금 복용 중(누르면 '지금 복용 중' 조건으로 약 기록) · 오늘 복용 체크 · 복용 경험(누르면 내 몸의 반응) · 진료 때 물어볼 질문(누르면 진료 준비).
- **오늘 복용 체크**: 시간대 버튼을 누르면 '복용했어요'로 바뀌고, 다시 누르면 취소됩니다. 필요할 때 먹는 약은 **지금 먹었어요**로 기록합니다. 접어 두면 다음 방문에도 접힌 상태로 기억합니다.

## 나의 약 기록 — 찾기

![기본 찾기 조건](screenshots/desktop/records-default-filters.webp)

| 제품명·성분 검색 | 약 종류로 찾기 | 경험으로 찾기 |
| --- | --- | --- |
| ![검색](screenshots/desktop/records-search.webp) | ![약 종류](screenshots/desktop/records-filter-category.webp) | ![경험](screenshots/desktop/records-filter-experience.webp) |

| 여러 조건 조합 (지금 복용 중 + 약 종류) | ★ 보관한 약만 | 처방·등록별 보기 |
| --- | --- | --- |
| ![조합](screenshots/desktop/records-filter-combined.webp) | ![보관](screenshots/desktop/records-starred.webp) | ![처방별](screenshots/desktop/records-by-prescription.webp) |

1. **보는 방법**: *약별로*는 제품 하나씩, *처방·등록별로*는 처방전 한 장(또는 일반약 등록 한 번)씩 보여 줍니다. 숫자는 현재 조건에 맞는 개수입니다.
2. **찾기 조건**은 처음부터 펼쳐져 있습니다.
   - *약 종류로 찾기*: 내가 등록한 약에 있는 종류만 나옵니다.
   - *경험으로 찾기*: 여러 개를 고르면 모두 남긴 약만 보입니다.
   - *더 좁히기*: 복용 상태 · 진료과 · 날짜(월) · ★ 보관한 약·기록만.
3. 적용한 조건은 위에 칩으로 표시되고, 칩을 눌러 하나씩 빼거나 **조건 지우기**로 모두 지웁니다.
4. 조건에 맞는 약이 없으면 약병 그림과 "조건을 줄여 보세요"가 나옵니다.
5. 목록 카드의 ☆을 누르면 보관(★)합니다.

## 약 등록

| 등록 방법 | 처방전 PDF 읽기 결과 | 약별 식약처 후보 확인 |
| --- | --- | --- |
| ![등록 방법](screenshots/desktop/register-options.webp) | ![PDF 결과](screenshots/desktop/register-prescription-pdf.webp) | ![후보 확인](screenshots/desktop/register-prescription-matched.webp) |

**처방전 촬영·업로드**

1. 사진을 찍거나 사진·PDF 파일을 고릅니다. 파일은 기기 안에서만 읽고 서버로 보내지 않습니다.
2. PDF에 글자가 있으면 바로 읽고, 사진·스캔 PDF는 OCR로 읽습니다. 처음 OCR을 쓸 때 인식 엔진을 내려받느라 시간이 걸릴 수 있습니다.
3. 처방일 · 진료과 · 의료기관 · 복약 안내와 약 목록이 채워집니다. 약마다 식약처 **제품 후보**가 보이고, 함량이 일치하면 '함량 일치'로 표시됩니다. 처방전에서 명확히 읽힌 값만 채우고, 모르는 값은 비워 둡니다.
4. 모든 값을 확인·수정한 뒤 **선택한 약 N개 한 번에 등록**을 누릅니다. 이미 등록한 약은 기본으로 빠져 있습니다.

가상 처방전 예시: [sample-virtual-prescription.pdf](screenshots/reports/sample-virtual-prescription.pdf) — 실제 약 이름만 넣어 만든 가상 문서로, 직접 업로드해 볼 수 있습니다.

**약 이름 직접 검색 · 이름만 직접 입력**: 기억나는 제품명으로 식약처 제품을 찾고 고릅니다. 찾지 못하면 '이름만 직접 입력해 등록'으로 저장합니다('직접 입력' 표시).

| 처방전 등록 직후 (처방·등록별 상세) |
| --- |
| ![등록한 처방](screenshots/desktop/register-saved-record.webp) |

## 약 상세와 식약처 정보

| 타이레놀 (e약은요 사진) | 공식 복용법·주의사항 | 노바스크 (낱알식별 사진) |
| --- | --- | --- |
| ![타이레놀](screenshots/api/mfds-detail-tylenol-easy-image.webp) | ![공식 정보](screenshots/api/mfds-official-info-tylenol.webp) | ![노바스크](screenshots/api/mfds-detail-novasc-grain-image.webp) |

- **제품 정보**: 성분 · 일반/전문 · 식약처 약효 분류 · 확인 상태(식약처 확인 / 직접 입력) · 품목기준코드.
- **사진**: 같은 품목기준코드의 식약처 공식 사진만, 아래에 출처를 표시합니다. 체험용 가상 약은 '체험' 아이콘, 직접 입력한 약은 기본 아이콘입니다.
- **약 종류**: 식약처 약효 분류를 기준으로 자동 지정되며 **종류 고치기**로 바꿀 수 있습니다.
- **반복 복용 일정**: 아침·점심·저녁·자기 전을 고르면 홈의 오늘 복용 체크에 나타납니다. 비워 두면 '필요할 때 먹는 약'입니다.
- **공식 정보 보기**: e약은요의 효능·복용 방법·사용 전 주의·주의사항(전문의약품 등 정보가 없으면 '공식 개요 정보 없음').

| 반복 복용 일정 | 같은 제품의 등록·경험 이력 |
| --- | --- |
| ![복용 일정](screenshots/desktop/item-intake-schedule.webp) | ![같은 제품 이력](screenshots/desktop/records-same-product-history.webp) |

## 내 몸의 반응

| 복용 경험 남기기 | 저장 후 약 상세 (날짜별 경험) |
| --- | --- |
| ![경험 입력](screenshots/desktop/experience-form.webp) | ![경험 저장](screenshots/desktop/item-detail-with-experience.webp) |

1. 약 상세의 **이 약 복용 경험 남기기**에서 복용한 날(모르면 비움)과 느낀 점을 씁니다.
2. 태그를 고릅니다.
   - **도움이 된 점**: 증상 완화를 느꼈어요, 복용하기 편했어요 등
   - **복용 후 느낀 불편함**: 속쓰림, 졸림 등
   - **복용 과정의 불편함**: 알약이 너무 커요, 맛이 불편해요, 삼키기 어려워요 등
   - **메모 표시**: 원인 미확인 등
3. 메모를 쓰면 **자동 정리 제안**(규칙 기반)이 나옵니다. 받아들일 때만 반영되고, 원본 메모는 그대로 남습니다.
4. 처방·등록별 상세의 저장된 경험에서 **다음 진료 질문에 담기**를 누르면 진료 준비의 질문에 추가됩니다.

![다음 진료 질문에 담기](screenshots/desktop/experience-to-visit-question.webp)

| 약별 요약 | 날짜별 타임라인 |
| --- | --- |
| ![약별 요약](screenshots/desktop/body-reactions.webp) | ![타임라인](screenshots/desktop/body-timeline.webp) |

- 모든 경험은 '환자가 직접 남긴 경험'으로 표시되며, 앱이 효과나 부작용을 판정하지 않습니다.
- 처방 전체에 남긴 경험은 '어느 약 때문인지는 확인되지 않은 기록'으로 구분됩니다.

## 내 컨디션 관리

![내 컨디션 관리](screenshots/desktop/condition.webp)

| 최근 14일 요약 | 7일 그래프 | 30일 그래프 |
| --- | --- | --- |
| ![요약](screenshots/desktop/condition-summary-14d.webp) | ![7일](screenshots/desktop/condition-chart-7d.webp) | ![30일](screenshots/desktop/condition-chart-30d.webp) |

| 컨디션 기록하기 | 날짜별 상세 | 삭제 확인 |
| --- | --- | --- |
| ![기록하기](screenshots/desktop/condition-form.webp) | ![상세](screenshots/desktop/condition-day-detail.webp) | ![삭제](screenshots/desktop/condition-delete-confirm.webp) |

1. **기간**: 7일 · 14일(기본) · 30일. 요약과 그래프가 함께 바뀝니다.
2. **요약**: 기록한 날 / 기간, 평균 컨디션(1~5), 평균 통증(0~10), 자주 기록한 증상. 기록하지 않은 날은 평균에서 뺍니다.
3. **그래프**: 실선은 컨디션(왼쪽 축), 점선은 통증(오른쪽 축)입니다. 기록 없는 날은 선이 끊기고 날짜 아래에 '—'가 표시됩니다(0점이 아님). 점을 누르면 그날 상세가 오른쪽(모바일은 아래)에 나옵니다.
4. **컨디션 기록하기**
   - 입력 항목: 기록 날짜(오늘부터 최근 90일), 오늘 컨디션(1~5), 통증(0~10), 피로도, 수면, 식사량, 소화, 불편한 증상(여러 개), 메모
   - 이미 기록한 날짜를 고르면 "저장하면 수정돼요"가 표시됩니다.
5. **수정·삭제**: 상세의 **이 날짜 기록 수정**, **삭제**(되돌릴 수 없음 안내 후). 결과는 요약·그래프·목록에 바로 반영되고 새로고침해도 유지됩니다.
6. **날짜별 컨디션 기록**: 최신순으로 7일씩 보이며, '이전 기록 더 보기'로 늘립니다.

## 함께 보기 · 보호자 · 의료진

| 체험 중 함께 보기 | ③ 항목·기간 고르기 | ④ 미리 보고 공유 |
| --- | --- | --- |
| ![체험 함께 보기](screenshots/desktop/together-trial.webp) | ![항목](screenshots/desktop/together-share-fields.webp) | ![미리보기](screenshots/desktop/together-share-preview.webp) |

| 공유 후 | 보호자 화면 | 의료진 화면 |
| --- | --- | --- |
| ![공유 중](screenshots/desktop/together-shared.webp) | ![보호자](screenshots/desktop/guardian-view.webp) | ![의료진](screenshots/desktop/staff-view.webp) |

- **기본 비공개**: 모든 기록은 내가 공유하기 전까지 다른 사람에게 보이지 않습니다.
- **연결**
  1. **사람 초대 · 연결 관리**에서 보호자의 이메일과 공유 범위(건강기록·약 정보)를 고르고 **초대 링크 만들기**를 누릅니다.
  2. 링크를 직접 전달합니다.
  3. 상대가 이메일 계정으로 로그인해 수락하면 연결됩니다.
- **기록 하나 공유하기**: ① 기록 → ② 함께 볼 사람 → ③ 보여 줄 항목·기간 → ④ 상대에게 보이는 모습을 확인하고 **이 기록 공유하기**. '공유 중인 기록'에서 **이 공유 멈추기**를 누르면 바로 멈춥니다.
- **관계 이름**(가족·연인·친구·보호자)은 나만 보는 표시입니다. 연결을 끊으면 모든 공유가 멈춥니다.
- **보호자 화면**(`/guardian`, 읽기 전용): 허락한 범위의 최근 안부·컨디션 흐름, 공유받은 약 기록만.
- **의료진 화면**(`/staff`): 관리자가 배정한 담당 환자만, 30일 평균·기록 일수·시연용 분류(의료적 판정 아님)와 기록 검토.
- 로그인 없는 체험 방문자는 연결·공유를 할 수 없습니다(이메일 계정 필요). 캡처의 보호자 주소 `guardian-…@carelog.invalid`는 존재하지 않는 가상 주소입니다.

## 진료 준비

![진료 준비](screenshots/desktop/visit-prep.webp)

| 진료 일정 입력 | 저장된 다음 진료 |
| --- | --- |
| ![입력](screenshots/desktop/visit-schedule-form.webp) | ![저장](screenshots/desktop/visit-schedule-saved.webp) |

1. **다음 진료** 카드의 **진료 일정 등록/변경**
   - 입력 항목: 진료 날짜(필수), 병원명, 진료과(목록에 없으면 '기타 · 직접 입력'), 진료 시간(선택)
   - 날짜를 비우고 저장하면 일정이 지워집니다.
   - 홈의 다음 진료 카드와 같은 데이터라, 수정하면 홈에도 바로 반영됩니다.
2. **진료 때 꼭 전할 것**: 다음 진료 · 지금 복용 중인 약 · 기억해 둔 불편 경험 · 물어볼 질문 요약.
3. **현재 복용 중이라고 기록한 약**, **기억해 둔 불편 경험**, **진료 때 보여주기 · 이전 처방 이력**은 접고 펼칠 수 있습니다.
4. **의사에게 물어볼 질문**: 추가 · 수정 · 완료 표시 · 삭제. '의료진과 공유'를 켠 질문만 담당 의료진이 볼 수 있습니다.

| 진료 때 보여주기 | 진료용 요약 | 인쇄·PDF 결과 |
| --- | --- | --- |
| ![보여주기](screenshots/desktop/visit-show.webp) | ![요약](screenshots/desktop/visit-summary.webp) | ![인쇄](screenshots/reports/visit-summary-print.webp) |

- **진료 때 보여주기**: 처방 한 건의 날짜·진료과, 당시 약(사진/아이콘 · 성분 · 1회 용량 · 횟수 · 시점 · 기간), 복용 경험, 질문을 큰 글씨로 보여 줍니다. 병원 시스템으로 전송되지 않습니다.
- **진료용 요약 · 인쇄**: 현재 복용 중인 약 · 이전 처방 이력 · 기억해 둔 불편 경험 · 다음 진료 질문을 A4 한 장으로 정리합니다. 브라우저 인쇄에서 'PDF로 저장'을 고르면 파일로 남습니다.
  - 예시 PDF: [visit-summary-sample.pdf](screenshots/reports/visit-summary-sample.pdf)
  - **컨디션 그래프·컨디션 기록은 진료용 요약에 포함되지 않습니다.** 컨디션은 '내 컨디션 관리'에서 화면으로 보여 주세요.

## 모바일 화면

| 체험 시작 | 로그인 | 홈 | 나의 약 기록 | 식약처 검색 |
| --- | --- | --- | --- | --- |
| ![모바일 체험 시작](screenshots/mobile/start.webp) | ![모바일 로그인](screenshots/mobile/login.webp) | ![모바일 홈](screenshots/mobile/home.webp) | ![모바일 나의 약 기록](screenshots/mobile/records.webp) | ![모바일 식약처 검색](screenshots/mobile/mfds-search.webp) |

| 약 상세 (실제 사진) | 내 몸의 반응 | 내 컨디션 관리 | 함께 보기 | 진료 준비 |
| --- | --- | --- | --- | --- |
| ![모바일 약 상세](screenshots/mobile/mfds-item-detail.webp) | ![모바일 내 몸의 반응](screenshots/mobile/body-reactions.webp) | ![모바일 내 컨디션 관리](screenshots/mobile/condition.webp) | ![모바일 함께 보기](screenshots/mobile/together.webp) | ![모바일 진료 준비](screenshots/mobile/visit-prep.webp) |

| 진료 때 보여주기 | 로그인 화면으로 확인 | 체험 종료 후 로그인 |
| --- | --- | --- |
| ![모바일 진료 때 보여주기](screenshots/mobile/visit-show.webp) | ![모바일 로그인 화면으로 확인](screenshots/mobile/trial-to-login-confirm.webp) | ![모바일 체험 종료 후 로그인](screenshots/mobile/login-after-trial-ended.webp) |

- 상단 메뉴는 가로로 넘겨 볼 수 있고, 지금 보고 있는 탭이 항상 화면 안에 보입니다.
- 체험 중 맨 위 띠의 **로그인 화면으로 · 체험 끝내기**는 모바일에서도 같은 위치에 있습니다.
