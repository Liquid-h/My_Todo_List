# RESTART

**멈춰도 다시 시작한다.**

GitHub Pages에 배포되는 개인용 지속성 관리 웹앱(V1)입니다.

## 기술 스택

- React
- TypeScript (strict)
- Vite
- Tailwind CSS
- LocalStorage (`restart_app_data`)
- GitHub Actions + GitHub Pages

## 주요 기능

- 인앱 탭 전환: Dashboard / History / Settings (라우터 미사용)
- 기본 활동 4개 자동 생성
  - Unity 개발 (주 4회)
  - 운동 (주 3회)
  - 알고리즘 (주 2회)
  - SQLD / 학습 (주 2회)
- 완료 레벨 기록
  - `NORMAL`, `MINIMUM`, `EMERGENCY`, `NOT_DONE`
- 주간 진행률 (월~일)
  - `NORMAL/MINIMUM/EMERGENCY`를 모두 동일한 성공 1회로 집계
- 스트릭
  - 활동별 `CURRENT / BEST`
  - `NOT_DONE` 시 현재 스트릭 종료
  - 하루 1개 이상 성공 기준 전체 스트릭 제공
- 복귀(RETURN) 추적
  - 마지막 성공 이후 날짜 간격이 2일 이상일 때(`gap >= 2`) 다음 성공 기록에 `isReturn: true`
- 기록 메모
  - 각 기록에 메모 저장 및 History 표시
- Settings
  - Export(JSON 다운로드)
  - Import(JSON 검증 + 덮어쓰기 확인)
  - Reset(확인 후 초기화)

## 데이터 모델

`src/types.ts`

- `Activity`
- `ActivityRecord`
- `Settings`
- `AppData` (`version: 1`)

## 로컬 실행

```bash
npm install
npm run dev
```

## 빌드

```bash
npm run build
```

## GitHub Pages 배포

- 워크플로: `.github/workflows/deploy.yml`
- `main` 브랜치 push 시 자동 빌드/배포
- Vite base: `/My_Todo_List/` (`vite.config.ts`)

> Repository Settings → Pages에서 **Build and deployment: GitHub Actions**를 선택하세요.
