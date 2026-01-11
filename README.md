# 물에 잠기는 자카르타 - 타자 연습 게임

아이들의 타자 실력을 늘리기 위한 게임입니다.

## 기능

- **다국어 지원**: 한글, 영어, 인도네시아어
- **레벨 시스템**: 1~10 레벨, 레벨이 올라갈수록 난이도 증가
- **점수 시스템**: 단어당 10점
- **기록 관리**: 언어별 최고 점수 10명까지 저장
- **시각 효과**: 대공포 발사 애니메이션, 레벨 업 애니메이션
- **음향 효과**: 배경음악 및 타격 효과음

## 기술 스택

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express
- **Database**: PostgreSQL

## 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 데이터베이스 설정

localhost:5432/jakarata_game
postgres / !QAZ2wsx

PostgreSQL을 설치하고 데이터베이스를 생성합니다:

```sql
CREATE DATABASE jakarta_game;
```

환경 변수를 설정하거나 `server/db.js` 파일에서 데이터베이스 연결 정보를 수정합니다:

- `DB_USER`: PostgreSQL 사용자명 (기본값: postgres)
- `DB_HOST`: 호스트 (기본값: localhost)
- `DB_NAME`: 데이터베이스명 (기본값: jakarta_game)
- `DB_PASSWORD`: 비밀번호 (기본값: postgres)
- `DB_PORT`: 포트 (기본값: 5432)

또는 환경 변수로 설정:

```bash
export DB_USER=postgres
export DB_HOST=localhost
export DB_NAME=jakarta_game
export DB_PASSWORD=your_password
export DB_PORT=5432
```

### 3. 음향 파일 추가 (선택사항)

`public/sounds/` 폴더에 다음 파일을 추가하세요:
- `background.mp3`: 배경음악 (저작권 없는 고전 일본 게임 배경음악)
- `hit.mp3`: 타격 효과음

**참고**: 음향 파일이 없어도 게임은 정상적으로 작동합니다. 단, 배경음악과 효과음이 재생되지 않습니다.

### 4. 서버 실행

터미널 1:
```bash
npm run server
```

### 5. 클라이언트 실행

터미널 2:
```bash
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속하세요.

## 게임 규칙

1. 하늘에서 단어 비가 내립니다
2. 타자를 쳐서 떨어지는 단어와 동일한 단어를 입력하면 점수를 얻습니다
3. 단어당 10점을 획득합니다
4. 레벨이 올라갈수록:
   - 단어의 양이 5%씩 증가
   - 떨어지는 속도가 5%씩 빨라짐
   - 더 어려운 단어가 등장
5. 레벨 업 기준:
   - Level 1: 100점
   - Level 2: 200점
   - Level 3: 300점
   - ... (레벨 × 100점)

## 프로젝트 구조

```
flood_jakarta/
├── server/              # 백엔드 서버
│   ├── db.js           # 데이터베이스 설정 및 초기화
│   ├── index.js        # Express 서버
│   └── package.json    # 서버 패키지 설정
├── src/                # 프론트엔드 소스
│   ├── components/     # React 컴포넌트
│   │   ├── GameScreen.tsx/css      # 게임 화면
│   │   ├── LanguageSelection.tsx/css # 언어 선택 화면
│   │   ├── Leaderboard.tsx/css      # 기록보기 화면
│   │   ├── MainMenu.tsx/css         # 메인 메뉴
│   │   └── NameInput.tsx/css        # 이름 입력 화면
│   ├── App.tsx         # 메인 앱 컴포넌트
│   ├── main.tsx        # 진입점
│   └── index.css       # 전역 스타일
├── public/             # 정적 파일
│   └── sounds/         # 음향 파일 (선택사항)
├── index.html          # HTML 템플릿
├── package.json        # 프로젝트 설정
├── tsconfig.json       # TypeScript 설정
├── vite.config.ts      # Vite 설정
└── README.md           # 프로젝트 문서
```

## 주요 기능 설명

### 게임 플레이
- 하늘에서 단어 비가 내립니다
- 타자를 쳐서 떨어지는 단어와 동일한 단어를 입력하면 대공포가 발사됩니다
- 단어를 맞추면 10점을 획득합니다
- 레벨이 올라갈수록 난이도가 증가합니다

### 레벨 시스템
- 각 레벨마다 점수 기준이 있습니다 (레벨 × 100점)
- 레벨이 올라갈수록:
  - 단어 생성 속도가 5%씩 빨라집니다
  - 단어 떨어지는 속도가 5%씩 빨라집니다
  - 동시에 떨어지는 단어 수가 5%씩 증가합니다
  - 더 어려운 단어가 등장합니다

### 기록 시스템
- 게임 종료 시 자동으로 점수가 저장됩니다
- 언어별로 최고 점수 10명까지 조회할 수 있습니다
- 이름, 점수, 레벨, 날짜가 기록됩니다

## 라이선스

이 프로젝트는 교육 목적으로 제작되었습니다.
