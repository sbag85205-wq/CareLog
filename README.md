<div align="center">

<img src="docs/assets/carelog-mascot.webp" alt="CareLog 구름 캐릭터" width="320" />

# CareLog

### 그때 먹었던 약, 나한테 어땠더라?

약 이름은 잊어도, 내 몸의 경험은 잊지 않도록.

**[로그인 없이 체험하기 → carelog-public.vercel.app](https://carelog-public.vercel.app)**

<sub>회원가입 없이 바로 체험 · 가상 예시 기록 포함 · 체험 기록은 24시간 뒤 자동 삭제</sub>

![Next.js](https://img.shields.io/badge/Next.js-16-111?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%C2%B7%20Postgres%20RLS-3ecf8e?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel)

</div>

<p align="center">
  <img src="docs/screenshots/desktop/overview-home.webp" alt="CareLog 홈 (PC)" width="73%" />&nbsp;&nbsp;<img src="docs/screenshots/mobile/overview-home.webp" alt="CareLog 홈 (모바일)" width="20.5%" />
</p>
<p align="center"><sub>실제 공개 사이트에서 체험 세션으로 캡처한 화면 (가상 데이터) · 왼쪽 PC, 오른쪽 모바일</sub></p>

> [!IMPORTANT]
> CareLog는 **개인의 복용 경험과 건강 기록을 정리해 진료 때 참고하도록 돕는 서비스**입니다. 약을 추천하거나 효과·부작용을 판정하지 않으며, 의료진의 진단이나 처방을 대체하지 않습니다.
> 공개 체험 사이트에는 **실제 이름·연락처·건강정보를 입력하지 마세요.** 화면의 모든 이름과 기록은 가상 데이터입니다.

---

## 목차

1. [프로젝트 소개](#1-프로젝트-소개)
2. [개발 배경과 문제 정의](#2-개발-배경과-문제-정의)
3. [CareLog가 집중하는 것](#3-carelog가-집중하는-것)
4. [바로 시작하기](#4-바로-시작하기)
5. [메뉴별 사용 가이드](#5-메뉴별-사용-가이드)
6. [사용 시나리오](#6-사용-시나리오)
7. [식약처 공공데이터 API 3종 연동](#7-식약처-공공데이터-api-3종-연동)
8. [시스템 아키텍처](#8-시스템-아키텍처)
9. [기술 스택](#9-기술-스택)
10. [데이터베이스 설계](#10-데이터베이스-설계)
11. [보안과 개인정보 보호](#11-보안과-개인정보-보호)
12. [테스트와 검증 결과](#12-테스트와-검증-결과)
13. [기술적 문제 해결 기록](#13-기술적-문제-해결-기록)
14. [로컬 실행 방법](#14-로컬-실행-방법)
15. [프로젝트 구조](#15-프로젝트-구조)
16. [현재 제한사항과 향후 계획](#16-현재-제한사항과-향후-계획)

자세한 화면별 사용법은 **[사용 가이드 (docs/user-guide.md)](docs/user-guide.md)** 에 있습니다.

---

## 1. 프로젝트 소개

| 항목 | 내용 |
| --- | --- |
| 서비스명 | **CareLog** (케어로그) |
| 한 줄 소개 | 먹었던 약과 그 약을 먹고 느낀 내 몸의 반응, 일상 컨디션을 쌓아 두고 다음 진료에 활용하는 개인 기록장 |
| 체험 주소 | <https://carelog-public.vercel.app> (로그인 없이 체험) |
| 소스 브랜치 | `design-v2-soft-glass` (공개 체험 사이트 Production) |
| 형태 | 반응형 웹앱 (PC·모바일 브라우저) |
| 개발 | 개인 프로젝트 (AX 액션러닝 개인과제) |

CareLog는 "언제 약을 먹을지" 알려 주는 복약 알림 앱이 아닙니다. **"그때 먹었던 약이 나한테 어땠는지"** 를 남겨 두는 서비스입니다.

- 처방전·약 상자·약국 영수증·약 이름 검색으로 약을 등록하면, 식약처 공식 제품 정보와 실제 의약품 사진을 함께 보관합니다.
- 약을 먹고 느낀 좋은 점과 불편했던 점을 태그와 메모로 남기고, 나중에 **약 종류·경험·진료과·날짜**로 다시 찾습니다.
- 하루하루의 컨디션과 통증을 기록해 그래프로 변화를 봅니다.
- 다음 진료 일정과 물어볼 질문을 정리하고, 진료실에서 **진료 때 보여주기** 화면이나 **진료용 요약(PDF)** 으로 의료진에게 보여 줍니다.

## 2. 개발 배경과 문제 정의

통원과 입원을 반복하며 진료를 받다 보면 이런 순간이 생깁니다.

| 겪었던 불편함 | CareLog의 해결 방법 |
| --- | --- |
| 예전에 먹었던 약의 **이름이 기억나지 않는다** | 처방전·약 상자·영수증을 사진/PDF로 등록하고, 성분·약 종류·진료과·날짜로 다시 찾기 |
| 어떤 약이 **잘 맞았고 어떤 약에서 불편했는지** 기억하기 어렵다 | 약별 복용 경험(도움이 된 점·불편함 태그 + 메모)과 같은 제품의 날짜별 경험 모아 보기 |
| 처방전, 메모, 약 봉투가 **여러 곳에 흩어진다** | 처방·일반약 등록을 한곳에 모으고 처방별·약별 두 가지 방식으로 보기 |
| 진료실에서 **과거 경험을 정확히 전달하기 어렵다** | 진료 준비: 지금 먹는 약·불편 경험·질문을 한 화면으로 정리, 진료 때 보여주기·진료용 요약(PDF) |
| **보호자 없이 진료**를 받을 때 기록을 전달할 사람이 없다 | 내 기록을 직접 화면으로 보여 주기, 필요하면 보호자와 고른 기록만 공유 |

## 3. CareLog가 집중하는 것

- **복용 여부가 아니라 복용 경험을 기록합니다.** 복용 체크는 보조 기능이고, 핵심은 "먹고 어땠는지"입니다. 원인을 판정하지 않으며, 여러 약을 함께 먹은 날의 기록은 '어느 약 때문인지 확인되지 않은 기록'으로 표시합니다.
- **다시 찾을 수 있게 분류합니다.** 제품명·성분 검색과 약 종류·경험 태그·복용 상태·진료과·날짜·★보관을 함께 걸어 찾습니다.
- **같은 제품은 같은 제품끼리.** 식약처 품목기준코드가 같을 때만 같은 제품으로 묶어 과거 경험을 보여 주고, 이름이 비슷하다는 이유로 합치지 않습니다.
- **공식 정보와 내 기록을 구분합니다.** 처방전 기재 정보, 식약처 제공 정보, 내가 남긴 경험에 출처를 각각 표시합니다.
- **하루 컨디션도 함께 봅니다.** 약과 무관한 일상 컨디션·통증·증상을 날짜별로 기록하고 7·14·30일 그래프로 확인합니다.
- **진료에 바로 쓸 수 있게.** 다음 진료 일정(병원·진료과·시간), 물어볼 질문, 진료 때 보여주기, 진료용 요약 PDF.
- **내가 고른 것만 공유합니다.** 기록은 기본 비공개이며, 보호자에게 기록 1건·항목·기간을 골라 읽기 전용으로 공유합니다.

## 4. 바로 시작하기

### 로그인 없이 체험하기 (권장)

<table>
  <tr><th width="50%">1. 구름이 소개 (첫 화면)</th><th width="50%">2. 체험 시작하기</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/desktop/start-intro.webp" alt="체험 시작 화면 - 구름이 소개" width="100%" /></td><td valign="top"><img src="docs/screenshots/desktop/start-begin-trial.webp" alt="체험 시작하기 버튼" width="100%" /></td></tr>
</table>

1. <https://carelog-public.vercel.app> 에 접속하면 구름이의 4단계 소개가 나옵니다. **건너뛰기**로 바로 마지막 단계로 갈 수 있습니다.
2. **체험 시작하기**를 누르면 회원가입·아이디·비밀번호 없이 방문자 전용 체험 기록장이 만들어집니다. 가상 예시 기록(처방 3건·복용 경험·컨디션 3일·질문)이 들어 있어 바로 둘러볼 수 있습니다.
3. 약 등록, 복용 경험·컨디션 기록, 진료 일정 등록 등 모든 기능을 실제로 써 볼 수 있습니다. 같은 브라우저로 다시 오면 **이어서 체험하기**로 계속합니다.
4. 끝낼 때는 맨 위 체험 띠의 **체험 끝내기** 또는 **로그인 화면으로**를 누릅니다.

> [!WARNING]
> **체험 기록은 지워집니다.** '체험 끝내기'나 '로그인 화면으로'를 누르면 그 자리에서 체험 기록이 모두 삭제되고, 누르지 않아도 **24시간 뒤 자동으로 삭제**됩니다. 방문자마다 기록이 따로 저장되어 다른 방문자에게는 보이지 않습니다.

<table>
  <tr><th width="50%">체험 중 '로그인 화면으로'</th><th width="50%">로그인 화면 (체험 종료 안내)</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/desktop/trial-to-login-confirm.webp" alt="로그인 화면으로 이동 확인" width="100%" /></td><td valign="top"><img src="docs/screenshots/desktop/login-after-trial-ended.webp" alt="체험 종료 후 로그인 화면" width="100%" /></td></tr>
</table>

### 아이디로 로그인 (발급 계정)

| 구분 | 접속 | 계정 |
| --- | --- | --- |
| 환자 | `/login` | 병원(관리자)이 `/admin/patients`에서 발급한 **아이디 + 비밀번호** |
| 보호자·의료진 | `/login/member` | 관리자가 준비한 이메일 계정 (보호자는 환자의 초대 링크를 수락해 연결) |
| 가상 데이터 데모 | `/demo` | 계정 없음 · 이 브라우저에만 저장되는 가상 데이터, '나 / 함께 보는 사람' 역할 전환 |

일반 사용자가 직접 가입하는 기능은 아직 없습니다([제한사항](#16-현재-제한사항과-향후-계획)). 이 문서에는 실제 계정 정보를 적지 않습니다.

## 5. 메뉴별 사용 가이드

상단 메뉴는 6개입니다: **홈 · 나의 약 기록 · 내 몸의 반응 · 내 컨디션 관리 · 함께 보기 · 진료 준비**.
PC와 모바일 브라우저에서 같은 메뉴를 쓰며, 모바일에서는 메뉴를 가로로 넘겨 보고 지금 화면의 탭이 항상 보입니다(모바일 화면: [사용 가이드 – 모바일](docs/user-guide.md#모바일-화면)).
아래는 핵심 사용법이며, 단계별 화면은 [사용 가이드](docs/user-guide.md)에 더 있습니다.

### 5-1. 홈 — 매일 열어 보는 것만

<img src="docs/screenshots/desktop/home.webp" alt="홈 전체 (PC)" width="100%" />

| 구성 | 사용 방법과 결과 |
| --- | --- |
| 히어로 | **약 등록하기**, **내가 먹었던 약 찾기** 바로가기 · **나의 기록장**(약 n개 · 경험 n건 · 마지막 기록) |
| 다음 진료 카드 | 진료 준비에서 등록한 일정(날짜·시간·병원·진료과·남은 날)이 그대로 보이고, 누르면 진료 준비로 이동합니다. 일정이 없으면 '다음 진료 일정을 등록해 보세요' + **일정 등록** |
| 요약 4칸 | 지금 복용 중 · 오늘 복용 체크 · 복용 경험 · 진료 때 물어볼 질문 — 누르면 해당 화면으로 |
| 오늘 복용 체크 | '지금 복용 중'인 약의 시간대(아침·점심·저녁·자기 전)를 누르면 '복용했어요'로 바뀌고 요약 칸이 바로 갱신됩니다. 누르지 않은 칸은 '안 먹었다'가 아니라 **'기록 없음'** 입니다 |

<table>
  <tr><th width="50%">복용 체크 전</th><th width="50%">복용 체크 후</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/desktop/home-intake-check-before.webp" alt="복용 체크 전" width="100%" /></td><td valign="top"><img src="docs/screenshots/desktop/home-intake-check-after.webp" alt="복용 체크 후" width="100%" /></td></tr>
</table>

### 5-2. 나의 약 기록 — 등록하고, 다시 찾기

<img src="docs/screenshots/desktop/records-default-filters.webp" alt="나의 약 기록 - 기본으로 펼쳐진 찾기 조건" width="100%" />

**찾기** — 들어오자마자 찾기 조건이 펼쳐져 있습니다(‘조건 접기’로 접을 수 있음).

1. 검색창에 기억나는 **제품명·성분 일부**를 입력합니다.
2. **약 종류로 찾기**(진통·해열제, 감기·기침약 등 실제 등록된 종류만)와 **경험으로 찾기**(증상 완화, 속쓰림, 졸림 등 내가 남긴 태그)를 고릅니다.
3. 필요하면 **더 좁히기**: 복용 상태(지금 복용 중·과거 복용) · 진료과 · 날짜(월) · ★ 보관한 약만.
4. 걸린 조건은 칩으로 표시되고 하나씩 빼거나 **조건 지우기**로 초기화합니다.
5. **보는 방법**: *약별로*(제품 단위) 또는 *처방·등록별로*(처방전 한 장·일반약 등록 한 번 단위).

<table>
  <tr><th width="50%">약 종류 + 복용 상태 조합</th><th width="50%">경험 태그로 찾기</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/desktop/records-filter-combined.webp" alt="여러 조건 조합" width="100%" /></td><td valign="top"><img src="docs/screenshots/desktop/records-filter-experience.webp" alt="경험으로 찾기" width="100%" /></td></tr>
</table>

**등록** — **약 등록하기**를 누르고 방법을 고릅니다.

| 방법 | 동작 |
| --- | --- |
| 처방전 촬영·업로드 | 사진 또는 PDF. PDF는 글자를 바로 읽고(pdf.js), 사진·스캔 PDF는 **브라우저 안에서 OCR**(tesseract.js)로 읽습니다. 처방일·진료과·의료기관·약 목록을 채운 뒤 약마다 식약처 후보를 보여 주고, **사용자가 모두 확인한 뒤** 한 번에 등록합니다 |
| 일반약 상자 / 약국 영수증 촬영 | 사진에서 읽은 제품명으로 식약처 후보를 제안, 사용자가 고름 |
| 약 이름 직접 검색 | 기억나는 제품명으로 식약처 제품 검색 → 후보 선택 |
| 이름만 직접 입력 | 식약처에서 찾지 못하면 이름만 등록 ('직접 입력' 표시, 다른 제품과 합치지 않음) |
| 바코드 스캔 | 준비 중 (직접 검색으로 연결) |

<table>
  <tr><th width="50%">가상 처방전 PDF 읽기 결과</th><th width="50%">약별 식약처 후보 대조</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/desktop/register-prescription-pdf.webp" alt="처방전 PDF 인식 결과" width="100%" /></td><td valign="top"><img src="docs/screenshots/desktop/register-prescription-matched.webp" alt="식약처 후보 대조" width="100%" /></td></tr>
</table>

<sub>캡처에 사용한 처방전은 실제 약 이름만 넣어 직접 만든 **가상 처방전 PDF**입니다: [sample-virtual-prescription.pdf](docs/screenshots/reports/sample-virtual-prescription.pdf). 사진·PDF는 서버로 전송되지 않고 기기 안에서 읽습니다.</sub>

**약 상세** — 목록에서 약을 누르면 식약처 공식 정보와 실제 사진, 약 종류(고칠 수 있음), 반복 복용 시간(복용 체크용), 같은 제품의 등록·경험 이력이 나옵니다. 자세한 내용은 [7. 식약처 API](#7-식약처-공공데이터-api-3종-연동).

### 5-3. 내 몸의 반응 — 약을 먹고 느낀 점

<table>
  <tr><th width="50%">경험 남기기 (약 상세)</th><th width="50%">저장된 경험 → 다음 진료 질문에 담기</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/desktop/experience-form.webp" alt="복용 경험 입력" width="100%" /></td><td valign="top"><img src="docs/screenshots/desktop/experience-to-visit-question.webp" alt="다음 진료 질문에 담기" width="100%" /></td></tr>
</table>

1. 약 상세 아래 **이 약 복용 경험 남기기**(또는 처방 기록 화면)에서 복용한 날과 **느낀 점**을 적습니다.
2. 태그를 고릅니다: **도움이 된 점**(증상 완화, 복용하기 편함 등) · **복용 후 느낀 불편함**(속쓰림, 졸림 등) · **복용 과정의 불편함** · **원인 미확인** 표시.
   메모를 쓰면 규칙 기반으로 태그·요약을 **제안**하며, 사용자가 확인해야만 반영됩니다(AI 판정 아님, 원본 메모 보존).
3. 저장한 경험의 **다음 진료 질문에 담기**를 누르면 진료 준비의 질문 목록에 추가됩니다.
4. **내 몸의 반응** 메뉴에서 *약별 요약*(같은 제품끼리, 도움/불편 기록 수, 자주 남긴 태그)과 *날짜별 타임라인*으로 모아 봅니다.

<img src="docs/screenshots/desktop/body-reactions.webp" alt="내 몸의 반응 - 약별 요약" width="100%" />

### 5-4. 내 컨디션 관리 — 하루하루의 몸 상태

<img src="docs/screenshots/desktop/condition.webp" alt="내 컨디션 관리 (PC)" width="100%" />

약과 무관한 **일상 컨디션**을 날짜별로 기록하고 변화를 봅니다. (약을 먹고 느낀 점은 '내 몸의 반응'에 기록합니다.)

1. 들어오면 **요약**(기록한 날 · 평균 컨디션 · 평균 통증 · 자주 기록한 증상)과 **컨디션 변화 그래프**가 바로 보입니다.
2. **기간**을 7일 · 14일 · 30일 중에서 고릅니다. 요약도 같은 기간으로 계산됩니다.
3. 그래프의 실선은 **컨디션(1~5점)**, 점선은 **통증(0~10점)** 입니다. 기록하지 않은 날은 0점이 아니라 **빈칸(—)** 으로 표시되고 평균에서도 빠집니다.
4. 그래프의 점이나 아래 **날짜별 컨디션 기록**(최신순, 7일씩 더 보기)을 누르면 그날의 상세(통증·피로·수면·식사·소화·증상·메모)가 나옵니다.
5. **컨디션 기록하기**: 기록 날짜(최근 90일), 컨디션, 통증, 피로도, 수면, 식사량, 소화, 증상, 메모를 입력합니다. 같은 날짜에 다시 저장하면 수정됩니다.
6. 상세에서 **이 날짜 기록 수정** / **삭제**(본인 기록만, 확인 후 삭제). 저장·수정·삭제는 그래프와 요약에 바로 반영됩니다.

<table>
  <tr><th width="50%">컨디션 기록하기</th><th width="50%">7일 그래프</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/desktop/condition-form.webp" alt="컨디션 기록 입력" width="100%" /></td><td valign="top"><img src="docs/screenshots/desktop/condition-chart-7d.webp" alt="7일 그래프" width="100%" /></td></tr>
</table>

### 5-5. 함께 보기 — 내가 고른 기록만 공유

<table>
  <tr><th width="50%">④ 미리 보고 공유</th><th width="50%">보호자 화면 (읽기 전용)</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/desktop/together-share-preview.webp" alt="공유 미리 보기" width="100%" /></td><td valign="top"><img src="docs/screenshots/desktop/guardian-view.webp" alt="보호자 화면" width="100%" /></td></tr>
</table>

- **연결**: '사람 초대 · 연결 관리'에서 보호자의 이메일과 공유 범위(건강기록·약 정보)를 정해 **초대 링크**를 만들고, 상대가 이메일 계정으로 로그인해 수락하면 연결됩니다. 연결을 끊으면 모든 공유가 멈춥니다.
- **기록 하나 공유하기**: 기록 1건 → 함께 볼 사람 → 보여 줄 항목(제품명·날짜, 복용 경험 등)과 기간 → **상대에게 보이는 모습을 미리 보고** 공유합니다. '공유 중인 기록'에서 언제든 멈출 수 있습니다.
- 공유받은 사람은 **읽기만** 할 수 있습니다. 관계 이름(가족·연인·친구·보호자)은 나만 보는 표시입니다.
- **의료진 화면**(`/staff`)은 관리자가 배정한 담당 환자만 보이며, 30일 컨디션 요약과 기록 검토를 제공합니다. 화면의 분류는 시연용 기준이며 의료적 판정이 아닙니다.

> [!NOTE]
> 로그인 없는 **체험 방문자는 서로 연결·공유할 수 없습니다**(초대 수락에 이메일 계정 필요). 위 공유·보호자·의료진 화면은 공개 사이트에서 **임시 가상 계정**(존재하지 않는 `carelog.invalid` 도메인)으로 실제 기능을 사용해 캡처했고, 캡처 후 계정과 기록을 삭제했습니다.

### 5-6. 진료 준비 — 진료실에서 바로 보여 주기

<img src="docs/screenshots/desktop/visit-prep.webp" alt="진료 준비 (PC)" width="100%" />

1. **다음 진료**: '진료 일정 등록/변경'에서 날짜(필수), 병원명, 진료과(목록 또는 직접 입력), 시간(선택)을 저장합니다. 홈의 다음 진료 카드와 같은 데이터이며, 남은 날(오늘이면 '오늘 진료가 있어요', 지난 일정은 음수 없이 '지난 진료 일정')을 보여 줍니다.
2. **진료 때 꼭 전할 것**: 다음 진료 · 지금 복용 중인 약 · 기억해 둔 불편 경험 · 물어볼 질문을 한 카드로 정리합니다.
3. **의사에게 물어볼 질문**: 추가·수정·완료 표시. '의료진과 공유'를 켠 질문만 담당 의료진이 미리 볼 수 있습니다.
4. **진료 때 보여주기**: 처방 한 건의 당시 약(사진/아이콘·성분·복용법·기간), 복용 경험, 질문을 큰 글씨로 보여 줍니다.
5. **진료용 요약 · 인쇄**: A4 한 장 요약을 열어 브라우저 인쇄로 **PDF로 저장**합니다.

<table>
  <tr><th width="50%">진료 때 보여주기</th><th width="50%">진료용 요약 (인쇄·PDF)</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/desktop/visit-show.webp" alt="진료 때 보여주기" width="100%" /></td><td valign="top"><img src="docs/screenshots/reports/visit-summary-print.webp" alt="진료용 요약 인쇄" width="100%" /></td></tr>
</table>

<sub>진료용 요약 PDF 예시(체험 가상 데이터): [visit-summary-sample.pdf](docs/screenshots/reports/visit-summary-sample.pdf) · 진료용 요약에는 **현재 복용 중인 약 · 이전 처방 이력 · 기억해 둔 불편 경험 · 다음 진료 질문**이 들어가며, **컨디션 그래프는 포함되지 않습니다.**</sub>

## 6. 사용 시나리오

> 감기로 이비인후과에서 약을 받았는데, 지난번 비슷한 약을 먹고 속이 쓰렸던 기억이 어렴풋한 사용자의 하루

1. **처방받기 → 약 등록**: 약국에서 받은 처방전을 찍어 **처방전 촬영·업로드**로 올립니다. 처방일·진료과와 약 목록이 채워지고, 약마다 식약처 후보가 표시됩니다. 확인 후 한 번에 등록합니다.
2. **공식 정보 확인**: 약 상세에서 성분·전문/일반·약효 분류, 실제 약 사진, **공식 정보 보기**(e약은요 복용법·주의사항)를 확인하고, 아침·저녁 복용 시간을 정합니다.
3. **복용 체크**: 홈의 **오늘 복용 체크**에서 먹은 시간대를 누릅니다.
4. **경험·컨디션 기록**: 사흘째 속이 쓰려 약 상세에서 '속쓰림' 태그와 메모를 남기고, **내 컨디션 관리**에 그날 컨디션·통증을 기록합니다.
5. **이전 기록 검색**: **나의 약 기록**에서 *경험으로 찾기 → 속쓰림*을 고르니, 반년 전 정형외과 소염진통제에도 같은 기록이 있었습니다.
6. **다음 진료 준비**: 그 경험을 **다음 진료 질문에 담기**로 질문 목록에 넣고, 진료 일정(병원·진료과·시간)을 등록합니다. 홈에 "진료가 2일 남았어요"가 보입니다.
7. **의료진에게 보여주기**: 진료실에서 **진료 때 보여주기**로 당시 약과 경험을 보여 주거나, **진료용 요약**을 PDF로 저장해 둡니다.

## 7. 식약처 공공데이터 API 3종 연동

모든 외부 호출은 **서버(Next.js Route Handler)에서만** 합니다. 브라우저는 인증키를 알지 못하며, 서버도 외부로 **검색어 또는 품목기준코드만** 보냅니다(사용자 정보·메모 없음).

| API (공공데이터포털) | CareLog에서 쓰는 곳 | 서버 경로 |
| --- | --- | --- |
| [식품의약품안전처_의약품 제품 허가정보](https://www.data.go.kr/data/15095677/openapi.do) (`DrugPrdtPrmsnInfoService08`) | 제품명·보험코드 검색 → 제품명·업체·**성분**·전문/일반·**약효 분류**·품목기준코드 / 상세 주의사항 요약 | `/api/medications/search`, `/api/medications/caution` |
| [식품의약품안전처_의약품개요정보(e약은요)](https://www.data.go.kr/data/15075057/openapi.do) (`DrbEasyDrugInfoService`) | **공식 복용법·효능·사용 전 주의·주의사항** (공식 정보 보기), **제품 사진(itemImage)** | `/api/medications/easy-info`, `/api/medications/image` |
| [식품의약품안전처_의약품 낱알식별 정보](https://www.data.go.kr/data/15057639/openapi.do) (`MdcinGrnIdntfcInfoService03`) | e약은요에 사진이 없는 제품의 **낱알 사진(ITEM_IMAGE)** 대체 조회 | `/api/medications/image` |

```mermaid
sequenceDiagram
    participant B as 브라우저
    participant S as Next.js 서버 (Vercel)
    participant P as 허가정보 API
    participant E as e약은요 API
    participant G as 낱알식별 API
    B->>S: 약 이름 검색 (로그인·체험 세션 필요)
    S->>P: item_name (검색어만)
    P-->>S: 제품 후보 (품목기준코드·성분·분류)
    S-->>B: 후보 목록 → 사용자가 선택해 저장
    B->>S: 사진 요청 (품목기준코드만)
    S->>E: itemSeq
    alt itemImage 있고 코드 일치
        E-->>S: 이미지 주소
    else 없음
        S->>G: item_seq
        G-->>S: ITEM_IMAGE (코드 일치할 때만)
    end
    S-->>B: 식약처 도메인 https 주소만 (없으면 null → 기본 아이콘)
```

**정확한 제품 식별을 사진보다 우선합니다.**

- 응답의 **품목기준코드가 요청과 정확히 같을 때만** 정보와 사진을 씁니다. 이름이 비슷한 다른 제품의 사진은 연결하지 않습니다.
- 사진 주소는 **식약처 도메인(`*.mfds.go.kr`)의 https 주소만** 통과시키고, 화면에 **출처**(식품의약품안전처 e약은요 / 낱알식별)를 표시합니다.
- 직접 입력한 약은 기본 아이콘, **체험·데모용 가상 약**은 '체험' 표시 아이콘을 쓰고 실제 사진을 조회하지 않습니다.
- 사진을 불러오지 못하거나, API가 응답하지 않거나, 활용 신청이 없으면 기본 아이콘으로 대체하고 오류 원인 코드만 서버 로그에 남깁니다(키·검색어 미기록). 같은 제품 사진 확인 결과는 서버 메모리에 잠시 보관합니다.

**실제 응답 예시** (2026-11-29, 공개 사이트에서 확인)

| 제품 | 허가정보 | e약은요 | 사진 |
| --- | --- | --- | --- |
| 타이레놀정500밀리그람(아세트아미노펜) | 일반의약품 · Acetaminophen · 해열·진통·소염제 · 품목기준코드 202106092 | 복용법·주의사항 제공 | e약은요 `itemImage` (nedrug.mfds.go.kr) |
| 노바스크정5밀리그람(암로디핀베실산염) | 전문의약품 · Amlodipine Besylate · 혈압강하제 · 품목기준코드 200610660 | **없음** (e약은요는 주로 일반의약품) → '공식 개요 정보 없음' 안내 | 낱알식별 `ITEM_IMAGE` |

<table>
  <tr><th width="50%">실제 검색 결과</th><th width="50%">타이레놀 상세 (e약은요 사진)</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/api/mfds-search-tylenol.webp" alt="식약처 검색 결과" width="100%" /></td><td valign="top"><img src="docs/screenshots/api/mfds-detail-tylenol-easy-image.webp" alt="타이레놀 상세" width="100%" /></td></tr>
  <tr><th width="50%">공식 복용법·주의사항</th><th width="50%">노바스크 상세 (낱알식별 사진)</th></tr>
  <tr><td valign="top"><img src="docs/screenshots/api/mfds-official-info-tylenol.webp" alt="공식 정보" width="100%" /></td><td valign="top"><img src="docs/screenshots/api/mfds-detail-novasc-grain-image.webp" alt="노바스크 상세" width="100%" /></td></tr>
</table>

> [!NOTE]
> 모든 의약품에 모든 정보가 있는 것은 아닙니다. 전문의약품은 e약은요 정보가 없는 경우가 많고, 사진은 정제·캡슐 위주로 제공되며, 시럽·외용제 등은 사진이 없을 수 있습니다. 이때 CareLog는 정보를 지어내지 않고 '정보 없음'과 기본 아이콘을 보여 줍니다. 공공데이터포털의 이용허락범위는 세 API 모두 '제한 없음'이며, 실제 인증키는 이 저장소에 포함되어 있지 않습니다.

## 8. 시스템 아키텍처

```mermaid
flowchart LR
    U["사용자 브라우저<br/>(PC·모바일)"]
    subgraph V["Vercel"]
        FE["Next.js 16 App Router<br/>React 19 클라이언트 화면"]
        API["Route Handlers /api/*<br/>로그인 · 식약처 · 관리자 · 체험 정리"]
        CRON["Vercel Cron<br/>매일 만료 체험 정리"]
    end
    subgraph SB["Supabase (carelog-dev)"]
        AUTH["Supabase Auth<br/>아이디·이메일 로그인 / 익명 체험 세션"]
        DB[("PostgreSQL<br/>RLS 정책 · SECURITY DEFINER RPC")]
    end
    MFDS["공공데이터포털 식약처 API 3종<br/>허가정보 · e약은요 · 낱알식별"]
    IMG["식약처 이미지 서버<br/>nedrug.mfds.go.kr"]
    CDN["jsDelivr CDN<br/>OCR 엔진·언어 데이터"]

    U --> FE
    FE -- "공개 키 + 사용자 세션<br/>(본인 데이터만, RLS)" --> AUTH
    FE -- "PostgREST / RPC" --> DB
    FE --> API
    API -- "세션 쿠키 확인" --> AUTH
    API -- "서버 비밀 키 (관리자·정리만)" --> DB
    API -- "검색어·품목기준코드만" --> MFDS
    CRON --> API
    U -- "약 사진 표시" --> IMG
    U -- "처방전 사진 OCR (기기 안에서)" --> CDN
```

- **화면**: Next.js App Router의 클라이언트 컴포넌트. 데이터는 브라우저의 Supabase 클라이언트가 **사용자 본인 세션**으로 직접 읽고 쓰며, 접근 범위는 DB의 RLS가 결정합니다.
- **서버 API**: 환자 아이디 로그인(쿠키 세션, 로그인 제한), 보호자·의료진 로그인, 식약처 API 중계, 관리자 환자 계정 발급, 만료 체험 정리(Cron, `CRON_SECRET`).
- **OCR·PDF 읽기**: 브라우저에서 실행(tesseract.js, pdf.js). 처방전 사진·PDF 파일은 서버로 업로드하지 않습니다.
- **사용하지 않는 것**: Supabase Storage, Edge Functions, 별도 백엔드 서버, AI/LLM API는 사용하지 않습니다. (복용 경험 태그 제안은 규칙 기반)

## 9. 기술 스택

| 영역 | 기술 | CareLog에서의 용도 |
| --- | --- | --- |
| 언어 | TypeScript 5 | 화면·서버·테스트 전체 |
| 프레임워크 | Next.js 16.4 (App Router, Turbopack) · React 19.3 | 화면 라우팅, Route Handler(서버 API), Vercel 배포 |
| UI·스타일 | Tailwind CSS 4 · Pretendard · lucide-react | Soft Glass 디자인(파스텔·유리 카드), 한글 가독성, 아이콘 |
| 그래프 | Recharts 3 | 컨디션·통증 그래프, 보호자·의료진 컨디션 흐름 |
| 문서 인식 | pdf.js(pdfjs-dist 6) · tesseract.js 7 | 처방전 PDF 글자 추출, 사진·스캔 PDF OCR (브라우저 안) |
| 인증 | Supabase Auth (@supabase/ssr, supabase-js) | 아이디·이메일 로그인, 익명 체험 세션, 쿠키 세션 |
| 데이터베이스 | Supabase PostgreSQL · RLS · RPC | 환자별 데이터 분리, 역할별 권한, 트랜잭션 처리 함수 |
| 외부 API | 공공데이터포털 식약처 API 3종 | 제품 검색·성분·분류, 공식 복용법·주의사항, 제품 사진 |
| 배포 | Vercel (Production, Cron) | 공개 체험 사이트, 만료 체험 매일 정리 |
| 테스트 | Vitest 5 · PGlite · Playwright | 단위 테스트, 실제 migration을 적용한 DB 권한 테스트, 브라우저 E2E |
| 도구 | ESLint 9 · Supabase CLI 3 · npm | 정적 검사, migration 적용·점검 |

## 10. 데이터베이스 설계

migration 14개(`supabase/migrations/`)로 만든 실제 구조입니다. 모든 공개 테이블은 RLS가 켜져 있고, 쓰기는 정책 또는 검증 로직이 있는 RPC로만 합니다.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "계정 (역할: patient·guardian·staff)"
    PROFILES ||--o| PATIENTS : "환자 본인 (profile_id)"
    PATIENTS ||--o{ PRESCRIPTIONS : "처방 / 일반약 등록"
    PRESCRIPTIONS ||--o{ PRESCRIPTION_ITEMS : "약 (품목기준코드)"
    PRESCRIPTIONS ||--o{ PRESCRIPTION_NOTES : "복용 경험"
    PRESCRIPTION_ITEMS o|--o{ PRESCRIPTION_NOTES : "어느 약 (선택)"
    PRESCRIPTION_ITEMS ||--o{ INTAKE_LOGS : "복용 체크"
    PATIENTS ||--o{ HEALTH_RECORDS : "컨디션 (하루 1건)"
    PATIENTS ||--o{ VISIT_QUESTIONS : "진료 질문"
    PATIENTS ||--o{ ACCESS_GRANTS : "보호자 연결 (범위)"
    PROFILES ||--o{ ACCESS_GRANTS : "보호자"
    PATIENTS ||--o{ RECORD_SHARES : "기록 1건 선택 공유"
    PRESCRIPTIONS ||--o{ RECORD_SHARES : ""
    PATIENTS ||--o{ STAFF_ASSIGNMENTS : "담당 의료진"
    PATIENTS ||--o| TRIAL_ACCOUNTS : "익명 체험 (private)"

    PATIENTS {
        uuid id PK
        uuid profile_id FK
        text display_name
        date next_visit_date
        text next_visit_hospital
        text next_visit_department
        time next_visit_time
    }
    PRESCRIPTION_ITEMS {
        uuid id PK
        uuid prescription_id FK
        text name
        text external_item_seq "식약처 품목기준코드"
        text_arr categories
        text_arr schedule_slots
        bool active
    }
    HEALTH_RECORDS {
        uuid id PK
        uuid patient_id FK
        date record_date "환자별 하루 1건"
        smallint condition "1-5"
        smallint pain "0-10"
        text_arr symptoms
        text memo
    }
    RECORD_SHARES {
        uuid id PK
        uuid prescription_id FK
        uuid grantee_id FK
        text_arr fields
        timestamptz expires_at
    }
```

| 영역 | 테이블 | 핵심 규칙 |
| --- | --- | --- |
| 사용자·환자 | `profiles`, `patients`, `admin_users`, `private.patient_credentials` | 로그인 계정(Auth) ↔ 프로필(역할) ↔ 환자. 환자 아이디·비밀번호 상태는 private 스키마 |
| 약·처방 | `prescriptions`, `prescription_items` | 처방전 1장/일반약 등록 1번 = 1건. 같은 제품 판단은 품목기준코드로만 |
| 복용 경험 | `prescription_notes` | 기록 전체 또는 약 1개에 대한 태그·메모·규칙 기반 요약 |
| 복용 체크 | `intake_logs` | 약·날짜·시간대(아침/점심/저녁/자기 전/필요 시) |
| 컨디션 | `health_records` | 환자·날짜당 1건, 본인만 작성·수정·**삭제**(migration 14) |
| 진료 | `patients.next_visit_*`, `visit_questions` | 진료 일정(migration 13), 질문(의료진 공유 여부) |
| 공유·권한 | `guardian_invitations`, `access_grants`, `record_shares`, `staff_assignments` | 초대 → 수락 → 범위별 연결, 기록 1건·항목·기간 선택 공유, 의료진 배정 |
| 익명 체험 | `private.trial_accounts` | 익명 세션 1개 = 체험 환자 1명, 24시간 만료·정리 |

<details>
<summary>migration 1~14 목록</summary>

| # | 파일 | 내용 |
| --- | --- | --- |
| 1–6 | `20261111040236` ~ `20261111040241` | 기반·핵심 테이블·접근 함수·기록 테이블·RLS·RPC |
| 7 | `20261115113717_patient_code_login` | 환자 로그인 자격 (private) |
| 8 | `20261118090000_patient_self_care` | 환자 본인 약·다음 진료일 |
| 9 | `20261120100000_admin_patient_accounts` | 관리자 환자 계정 발급 |
| 10 | `20261123090000_prescription_history` | 처방 이력·약·복용 경험 |
| 11 | `20261124090000_feelpill_records` | 일반약 통합, 복용 체크, 선택 공유 |
| 12 | `20261125090000_public_trial` | 로그인 없는 익명 체험 |
| 13 | `20261128090000_next_visit_details` | 다음 진료 병원·진료과·시간 |
| 14 | `20261129090000_health_record_delete` | 컨디션 기록 본인 삭제 |

되돌리기 SQL은 `supabase/rollback/`에 있습니다.
</details>

## 11. 보안과 개인정보 보호

구현된 보호 장치를 정리합니다. 이 프로젝트는 과제용 프로토타입이며, 의료정보 관련 법규 준수나 완전한 보안을 보장하지 않습니다.

| 항목 | 구현 |
| --- | --- |
| 인증 | Supabase Auth. 환자는 관리자가 발급한 아이디(서버 로그인 API가 확인 후 세션 쿠키 발급), 보호자·의료진은 이메일, 체험은 익명 세션 |
| 데이터 접근 | 모든 공개 테이블 RLS. 환자 본인 · 연결된 보호자(허락한 범위) · 배정된 의료진만 조회. 관리자도 RLS로 환자 기록을 직접 보지 않음 |
| 쓰기 제한 | 컬럼 단위 권한(예: 환자는 `patients`의 진료 일정 칸만 수정), 검증이 필요한 쓰기는 RPC로만 |
| 역할 분리 | 보호자는 읽기 전용·공유받은 항목만, 의료진은 담당 환자만, 체험 방문자는 자기 체험 환자만 |
| 익명 체험 | 방문자마다 별도 환자 행, `start_trial()`은 익명 세션만 실행 가능, 24시간 만료 → 기록 삭제 + 익명 계정만 Auth 삭제(매일 Cron + 체험 끝내기 즉시) |
| 컨디션 삭제 | 본인 기록만 삭제하는 정책 1개(migration 14). 보호자·의료진·다른 방문자는 0건 |
| 로그인 보호 | IP별 요청 제한, (공개 사이트) 계정별 실패 제한 — 메모리 기반 일시 차단 |
| 외부 API 키 | `MFDS_SERVICE_KEY`·`SUPABASE_SECRET_KEY`는 서버 환경변수에서만 사용. `.env*`는 Git 제외(`.env.example`은 이름만) |
| 의약품 사진 | 품목기준코드 정확 일치 + 식약처 도메인 https만 허용 |
| 가상 데이터 | 체험·데모·테스트는 모두 가상 이름(`(체험)`, `(가상)`)과 존재하지 않는 도메인 계정 사용 |

## 12. 테스트와 검증 결과

최종 배포 커밋 `4f66b61` 기준으로 다시 실행한 결과입니다(2026-11-29).

| 종류 | 도구 | 검증 목적 | 결과 |
| --- | --- | --- | --- |
| 타입 검사 | `tsc --noEmit` | 전체 타입 안정성 | 통과 |
| 정적 검사 | ESLint | 코드 규칙·React 규칙 | 통과 (경고 0) |
| 단위 테스트 | Vitest | 날짜·필터·분류·식약처 응답 처리·사진 주소 검증·진료 일정 표시·로그인 제한 등 | **148개 통과** (25개 파일) |
| DB 테스트 | Vitest + PGlite | migration 1~14를 실제로 적용해 RLS·RPC·역할별 권한·체험 분리·되돌리기 SQL 검증 | **147개 통과** (11개 파일) |
| 브라우저 E2E (로컬) | Playwright | 데모 화면 전체 흐름, 모바일·PC, 콘솔 오류·가로 넘침 | **33개 통과** |
| 체험 사이트 E2E (로컬) | Playwright | 구름이 소개·체험 시작·로그인 화면 이동 | **4개 통과** |
| 실제 DB 테스트 | Playwright + carelog-dev | 실제 DB에서 역할 권한, 진료 일정, 컨디션 삭제 권한, 익명 체험 분리·정리 (임시 가상 계정, 끝나면 삭제) | 통과 (최종 수정 시 관련 스펙 재실행) |
| 실제 공개 사이트 | Playwright → carelog-public | 실제 배포에서 식약처 API 3종, 체험→로그인, 컨디션, 진료 일정, PDF, PC·모바일 | **7개 통과** |
| 프로덕션 빌드 | `next build` | 배포 빌드 | 통과 |

**검증하지 못한 항목**

- 실제 사용자 단말·브라우저 다양성(iOS Safari 등)은 자동화하지 않았습니다(Chromium 기준).
- 사진 OCR 인식률은 촬영 상태에 따라 달라지며, 캡처·테스트는 가상 처방전 PDF(글자 레이어)로 진행했습니다.
- 실제 의료 현장에서의 사용성 평가는 하지 않았습니다.

## 13. 기술적 문제 해결 기록

| 문제 | 원인 | 해결 | 검증 |
| --- | --- | --- | --- |
| 공개 사이트에서 '체험을 시작할 수 없어요' | `NEXT_PUBLIC_*` 값은 **빌드할 때** 코드에 고정되는데, Production 빌드에 Supabase 주소가 없었음 | 배포된 JS에서 Supabase 주소 존재 여부를 비교해 원인 확인 → 환경변수 확인 후 캐시 없이 재배포 | 체험 시작 → 홈까지 실제 사이트 확인 |
| 익명 방문자끼리 기록이 섞이면 안 됨 | 로그인 없는 체험도 같은 DB를 사용 | 익명 세션마다 별도 환자 행을 만드는 `start_trial()`, 기존 RLS 그대로 적용, 익명 세션만 실행 가능 | DB 테스트 + 실제 DB에서 동시 5명 분리 확인 |
| 체험 종료 후 세션·계정 정리 | 끝낸 체험의 Auth 계정이 남음 | `end_trial()` → 기록 삭제, 정리 함수가 '끝난 익명 계정'만 골라 Auth 삭제, 매일 Cron | 실제 사이트에서 기록 삭제·쿠키 제거 확인 |
| 비슷한 이름의 다른 약 사진이 붙을 위험 | 이름 검색 결과는 여러 제품이 섞임 | 품목기준코드 정확 일치일 때만 사용, e약은요 → 낱알식별 순서, 식약처 도메인만 허용 | 단위 테스트(다른 코드·다른 도메인 차단) + 실제 타이레놀/노바스크 |
| 진료 일정 칸 추가 후 이전 DB에서 화면이 깨질 위험 | 새 칸(migration 13) 조회 실패 시 전체 불러오기 실패 | 칸이 없으면 날짜만 조회하도록 대체, 입력칸 대신 안내 | 적용 전·후 모두 동작 확인 |
| 그래프 점을 눌러도 그날이 선택되지 않음 | Recharts 3에서 클릭 이벤트 값 형식이 바뀜 | `activeLabel`(날짜) 우선 사용 + 강조 점 클릭 처리 | 브라우저 테스트로 날짜 선택 확인 |
| PC에서 메뉴 6개 중 일부가 밀려 안 보임 | 메뉴 추가 후 헤더 한 줄에 체험 버튼까지 들어감 | 1280px 미만은 메뉴를 로고 아래 줄로, 체험 버튼은 상단 체험 띠에만 | 1366·1024px에서 6개 탭 모두 화면 안 |
| 로그아웃 요청이 '중단됨'으로 기록 | 응답 본문을 받기 전에 화면 이동 | 응답을 끝까지 받은 뒤 이동 | 실제 사이트 네트워크 오류 0건 |
| 같은 경험 검색을 여러 곳에서 따로 제공 | 홈·약 기록에 분류 기능이 흩어짐 | '약 종류로 찾기·경험으로 찾기'를 약 기록의 찾기 조건으로 통합, 보는 방법과 분리 | E2E로 조합·초기화 확인 |

## 14. 로컬 실행 방법

> 기존 운영 DB가 아니라 **본인의 Supabase 프로젝트**를 만들어 사용하세요. Supabase 없이도 가상 데이터 데모(`/demo`)는 동작합니다.

**필요 환경**: Node.js 22 (검증 버전 22.23), npm 10+, Git. DB 테스트는 PGlite로 실행되어 별도 DB가 필요 없습니다.

```bash
# 1) 받기 — 최신 소스는 design-v2-soft-glass 브랜치
git clone https://github.com/sbag85205-wq/CareLog.git
cd CareLog
git switch design-v2-soft-glass

# 2) 설치
npm ci

# 3) 환경변수 (값은 .env.local 에만, 커밋 금지)
cp .env.example .env.local
chmod 600 .env.local
```

**Supabase 연결** (본인 프로젝트)

1. [supabase.com](https://supabase.com)에서 새 프로젝트를 만들고, Project Settings → API Keys에서 Project URL·Publishable key·Secret key를 `.env.local`에 넣습니다.
2. migration 적용: Supabase CLI로 프로젝트를 연결하고 `supabase/migrations/`를 적용합니다.
   ```bash
   npx supabase login            # 브라우저 로그인 (토큰을 명령줄에 적지 않기)
   npx supabase link --project-ref <내-프로젝트-ref>
   npx supabase db push --remote --dry-run   # 적용될 파일만 확인
   npx supabase db push --remote             # 연결한 원격 프로젝트에 적용
   ```
   자세한 절차·점검 SQL: [supabase/README.md](supabase/README.md)
3. (선택) 로그인 없는 체험: 대시보드 Authentication → Sign In / Providers → **Allow anonymous sign-ins**를 켜고 `NEXT_PUBLIC_CARELOG_TRIAL_NOTICE=1`.
4. (선택) 식약처 검색: [공공데이터포털](https://www.data.go.kr)에서 위 3개 API 활용 신청 후 `MFDS_SERVICE_KEY`에 Decoding 키. 없으면 검색 대신 이름 직접 입력으로 동작합니다.
5. (선택) 환자 계정: `/admin/patients`에서 발급(관리자 계정은 `scripts/provision-member.mjs` 참고).

```bash
npm run dev          # http://localhost:3000  (/demo 는 환경변수 없이도 동작)
npm run lint
npx tsc --noEmit
npm test             # 단위 테스트
npm run test:db      # DB 권한 테스트 (PGlite, 외부 DB 불필요)
npm run test:e2e     # 브라우저 E2E (가짜 Supabase 주소로 실행, 실제 DB 접속 없음)
npm run build && npm start
```

## 15. 프로젝트 구조

```text
src/
├─ app/                     # 페이지·라우팅 (App Router)
│  ├─ start/ login/ my/     #   체험 시작 · 환자 로그인 · 환자 화면
│  ├─ guardian/ staff/ admin/ invite/ demo/
│  └─ api/                  #   서버 API: patient-auth · member-auth · medications · admin · trial
├─ components/
│  ├─ rx/                   #   약 기록·등록·상세·내 몸의 반응·함께 보기·약 사진
│  ├─ patient-db/           #   환자 앱 틀·내 컨디션 관리·진료 준비·로그인·처방전 등록
│  ├─ patient-ui/           #   Soft Glass 공통 UI (카드·버튼·상단 메뉴·구름 캐릭터)
│  ├─ trial/ care-team/ admin/ demo/
├─ lib/
│  ├─ repository/           #   데이터 접근 계층 (Supabase / 데모용 localStorage, 같은 인터페이스)
│  ├─ rx/                   #   약 기록 모델·분류·검색 필터·경험 태그 제안
│  ├─ prescription/         #   처방전 PDF·OCR 읽기와 해석
│  └─ supabase/ next-visit.ts trial-session.ts ...
├─ server/
│  ├─ mfds/                 #   식약처 API 3종 (검색·주의사항·e약은요·사진)
│  ├─ patient-auth/ supabase/ trial/ admin/
supabase/
├─ migrations/              # DB migration 1~14
├─ rollback/                # 되돌리기 SQL
├─ tests/                   # PGlite DB 권한 테스트
└─ verify/                  # 원격 적용 전·후 읽기 전용 점검 SQL
e2e/ e2e-trial/ e2e-remote/ # Playwright: 로컬 데모 · 체험 사이트 · 실제 DB(임시 가상 계정)
scripts/                    # 원격 migration 래퍼, 체험 정리·초기화, 가상 계정 발급
docs/
├─ user-guide.md            # 화면별 상세 사용 가이드
├─ public-trial.md          # 공개 체험 사이트 운영
├─ screenshots/             # README 캡처 (desktop · mobile · api · reports)
└─ archive/                 # 개발 중간 기록 (보관용)
```

## 16. 현재 제한사항과 향후 계획

**현재 제한사항**

- 일반 사용자가 직접 가입하는 기능이 없습니다. 실제 계정은 관리자가 발급하고, 공개 사이트에서는 로그인 없는 체험을 사용합니다.
- 체험 방문자는 보호자 연결·공유를 할 수 없습니다(이메일 계정 필요).
- 바코드 스캔은 준비 중입니다(직접 검색으로 연결).
- 사용자가 직접 찍은 약 사진을 저장·표시하는 기능은 없습니다. 처방전·상자 사진은 글자를 읽는 데만 쓰고 저장하지 않습니다.
- 진료용 요약 PDF에는 컨디션 그래프가 들어가지 않습니다.
- 식약처에 정보·사진이 없는 제품은 기본 아이콘과 '정보 없음'으로 표시됩니다.
- 컨디션 기록은 최근 90일만 불러오고 기록할 수 있습니다.
- 공개 체험 사이트와 기존 배포가 같은 개발용 DB(carelog-dev)를 사용합니다.

**향후 계획** (아직 구현하지 않은 것)

- Google OAuth 등 일반 사용자용 회원가입·로그인
- 사용자가 직접 찍은 약 사진 첨부 (공식 사진과 구분 표시)
- 복용 기간과 컨디션 변화를 한 그래프에서 연결해 보기
- 진료용 PDF에 컨디션 그래프를 선택적으로 포함
- 복용 경험 요약 고도화 (현재는 규칙 기반 제안)
- 식약처 정보가 없는 제품에 대한 안내 개선, 바코드 등록

---

<div align="center">
<sub>CareLog는 개인의 기록을 관리하고 진료 때 참고할 정보를 정리하는 서비스이며, 의료진의 진단이나 처방을 대체하지 않습니다.<br/>
의약품 정보·사진 출처: 식품의약품안전처 공공데이터 (공공데이터포털)</sub>
</div>
