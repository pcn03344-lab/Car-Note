# Car-Note (차고노트)

새 Codex에서 시작할 때는 [개발 인수인계](HANDOFF.md)와 [저장소 작업 지침](AGENTS.md)을 먼저 확인하세요.

기존 1.2.0 Android 앱의 화면과 정비 로직을 web/로 옮겨 웹과 Android가 함께 사용합니다.
현재 웹 개발 버전은 1.3.0입니다. 화면·정비 기능은 웹에서 먼저 확인합니다.
APK는 제작 요청이 있을 때 npm run build:apk로 만듭니다.

## 바로 테스트

배포된 웹 주소는 https://motogage-maintenance.honest-llama-5227.chatgpt.site 입니다.
PC와 갤럭시 Chrome 또는 삼성 인터넷에서 같은 주소를 엽니다.
현재 웹은 공개 링크로 접속할 수 있습니다.

차량·브랜드·차종 선택, 기본 차량 사진, 사용자 사진, 정비 기록, 정비 주기,
비용 통계, CSV 내보내기와 JSON 백업·복원을 웹에서 확인할 수 있습니다.
PC와 휴대폰은 각각 자신의 브라우저에 데이터를 저장합니다.
같은 데이터를 비교하려면 한쪽에서 JSON 백업을 내려받고 다른 쪽에서 복원합니다.

## 정비 일정과 완료 처리

자동 계산 일정은 실제 정비 이력의 날짜·누적 주행거리와 차량별 주기를 사용합니다.
기준 기록이 없는 항목은 자동 예정·임박 계산에서 제외하고, 차량 상세와 일정 화면에서 기준 기록 입력을 안내합니다.
직접 등록한 일정은 기준 기록 없이도 사용자가 정한 목표대로 표시하며, 카드에 자동 계산/직접 등록 출처를 구분합니다.
거리 또는 날짜 중 먼저 도달하는 기준을 사용하고, 예정 → 정비 임박 → 정비 시점(당일 또는 목표 거리 도달) → 기한 초과로 표시합니다.
정비 완료와 기본 항목의 정비 기록은 실제 날짜·당시 누적 주행거리 입력 후 확인 화면을 거쳐 저장합니다.
확인 전에는 이력·비용·완료 상태를 변경하지 않으며, 입력 수정이나 취소가 가능합니다.

모바일 홈 배너는 165px이며, 정비 현황 바로 아래에 차량 목록을 배치합니다.
차량 상세의 필수·기타 정비 목록은 최근 기록 기준의 진행률을 표시합니다. 편집에서 항목을 삭제·복구하거나 두 분류 사이로 이동할 수 있으며, 행을 약 0.5초 누른 뒤 끌면 순서를 바꿀 수 있습니다.
정비 일정 카드의 날짜·거리 정보와 하단 버튼 행을 분리합니다.

## PC에서 개발 서버 실행

Node.js 20 이상을 설치하고 이 폴더에서 아래 명령을 실행합니다.
GitHub에서 받은 Car-Note 폴더에서 터미널을 여세요. 이 위치에 package.json이 있습니다.

```bash
npm ci
npm run dev
```

PC에서 http://localhost:5173 을 엽니다.
web/의 파일을 저장하면 열려 있는 개발 화면이 자동으로 새로고침됩니다.
입력 대화상자가 열려 있으면 닫힌 뒤 새로고침됩니다.
저장한 차량 데이터는 브라우저 저장소에서 다시 읽습니다.
개발 서버는 web/ 폴더만 제공하며 서명키와 Android 소스는 제공하지 않습니다.

## 갤럭시에서 로컬 웹 테스트

1. PC와 갤럭시를 같은 Wi-Fi에 연결합니다.
2. PC에서 npm run dev를 실행한 상태로 둡니다.
3. 터미널의 Phone 주소를 갤럭시 브라우저에서 엽니다.
4. Phone 주소가 표시되지 않으면 Windows의 ipconfig에서 Wi-Fi IPv4 주소를 찾습니다.
   예를 들어 PC 주소가 192.168.0.20이면 http://192.168.0.20:5173 을 엽니다.
5. Windows 방화벽이 묻는 경우 신뢰하는 사설 네트워크에서 Node.js 접속을 허용합니다.

연결이 안 되면 같은 Wi-Fi인지, 공유기의 게스트 네트워크 격리가 있는지 확인합니다.
갤럭시에서 localhost는 갤럭시 자신을 가리키므로 PC의 IPv4 주소를 사용합니다.
일반 화면과 파일 테스트는 위 HTTP 주소에서 할 수 있습니다.
위치·블루투스·백그라운드 알림은 Android APK의 디바이스 모듈을 연결한 뒤 실기기에서 확인합니다.
PC를 종료한 뒤에도 테스트하려면 위에 안내한 배포 웹 주소를 사용합니다.

## 프로젝트 구조

| 경로 | 용도 |
| --- | --- |
| web/app.js | 모든 플랫폼의 화면, 차량·정비 기능 |
| web/vehicle-catalog.js | 브랜드·차종 목록 |
| web/vehicle-photos.js, web/assets/ | 기본 사진과 출처 |
| web/platform.js | 웹 파일 선택·다운로드, 사진 처리, Android 브리지 선택 |
| web/storage.js | 저장 키, 이전 저장본, Android 저장소 연결 |
| android/app/src/main/java/ | 파일 선택, 디바이스 기능, 내부 파일 저장소 |
| android/app/src/main/res/xml/ | Android 백업·기기 전송 규칙 |
| scripts/dev-server.mjs | 자동 새로고침 개발 서버 |
| scripts/build-web.mjs | 배포용 dist 생성 |
| scripts/prepare-android.mjs | 같은 web 소스를 Android assets로 준비 |
| scripts/build-android.mjs | 요청 시 APK 제작 |
| tests/ | 웹·마이그레이션·브리지·개발 서버 테스트 |

Android assets/web와 dist는 생성물입니다. 기능 수정은 web/에서 합니다.
prepare:android에서 오래된 WebView 문법에 맞게 JavaScript를 변환하며,
차량·정비 기능의 원본은 web/ 한 곳에 있습니다.
GPS·블루투스·백그라운드 알림은 DeviceFeatures.java에 연결할 확장 지점이 있습니다.
현재 이 세 기능의 실제 센서·권한 코드는 구현 전이므로 지원 상태가 false입니다.
브라우저에서 가상 주행거리나 가짜 디바이스 결과를 생성하지 않습니다.

## 검사와 웹 배포 준비

```bash
npm run check
npm test
npm run build:web
```

dist 폴더를 정적 웹 호스팅에 배포합니다.
로컬 자동 새로고침은 개발 서버가 켜져 있을 때 반영됩니다.
호스팅된 주소는 build:web 결과를 배포한 뒤 새로고침하면 반영됩니다.

## 요청 시 Android APK 제작

JDK 17 또는 21, Android SDK API 35와 Build Tools 35가 필요합니다. Android Studio SDK Manager에서 설치하고 `ANDROID_HOME`을 지정합니다. Linux x64에서는 `npm run android:setup`으로 SDK를 준비할 수 있습니다.

| 채널 | 명령 | 홈 화면 이름 | 패키지 |
| --- | --- | --- | --- |
| 테스트 | `npm run build:apk -- --test` | 차고노트 테스트 | `app.chagonote.mobile.gv70test` |
| 정식 | `npm run build:apk` | 차고노트 | `app.chagonote.mobile` |

먼저 `npm ci`를 실행합니다. `android/versions.json`에서 채널의 버전을 확인하고, 이전 실제 빌드보다 높은 versionCode를 설정합니다. 테스트는 같은 기본 버전에서 `-test.N`을 올립니다. 정식 배포는 오류 수정·소규모 개선에 패치, 신규 기능에 마이너, 큰 기능·구조 변경에 메이저를 사용합니다.

빌드 스크립트는 APK 내부의 versionName·versionCode·패키지명과 표시 이름을 검사한 뒤 `release/차고노트_Ver<versionName>.apk`와 같은 이름의 `.apk.json`을 보관합니다. 예를 들어 테스트 파일은 `차고노트_Ver1.3.0-test.3.apk`, 정식 후보는 `차고노트_Ver1.4.0.apk`입니다. 같은 이름의 기존 산출물은 보호하며, 보관된 동일 패키지 APK의 versionCode가 같거나 높으면 빌드를 중단합니다. JSON에는 파일명, 채널, 버전, 패키지명, 크기, SHA-256, 제작 시각, Git 커밋 및 미커밋 변경 여부를 기록합니다.

각 채널의 기존 서명 키가 필요합니다. 기본 경로는 정식 `android/signing/chagonote.p12` 및 `android/signing/password`, 테스트 `android/signing/test.p12` 및 `android/signing/test-password`입니다. 다른 위치를 쓰면 `ANDROID_KEYSTORE`와 `ANDROID_KEYSTORE_PASSWORD_FILE`을 설정합니다. `CHAGONOTE_KEYSTORE_PASSWORD` 환경 변수도 사용할 수 있습니다. 테스트 서명 인증서는 이전 테스트 APK와 대조합니다. 키와 암호, APK는 저장소 추적 대상에서 제외합니다.

`npm run prepare:android`는 WebView용 웹 파일을 생성합니다.

## 기존 데이터와 업데이트

현재 기본 JSON 형식의 version:1, 차량 ID, 기록 ID, 브랜드, 차종,
maintenanceRules, oilRule, 사진 데이터를 호환합니다.
저장 스키마 버전은 별도 schemaVersion:2로 관리합니다.

- 웹에서 garage-note-v1 키를 계속 사용합니다.
- 예전 version:1 JSON을 검증하고 새 스키마로 변환합니다.
- 이전 정상 저장본을 보관하고 현재 저장본을 읽을 수 없으면 복구를 시도합니다.
- 지원 버전보다 새로운 스키마와 손상 데이터는 임의로 빈 데이터로 덮어쓰지 않습니다.
- 사용자가 선택한 JSON 복원은 확인 화면을 거쳐 현재 데이터를 교체합니다.
- 웹에서 입력한 내용과 APK 내부 데이터는 JSON으로 서로 옮길 수 있습니다.

다음 APK의 첫 실행에서는 기존 WebView의 garage-note-v1 데이터를 읽고
앱 내부 garage-data.json으로 원자적으로 저장합니다.
이후 Android는 앱 내부 파일을 우선 사용하고 최근 정상 저장본도 보관합니다.
패키지명 app.chagonote.mobile, 원래 서명키, 내부 앱 주소를 유지하므로
APK 업데이트와 화면 파일 교체 시 사용자 데이터가 유지됩니다.
이 Android 저장 개선은 다음 APK 제작·설치 때 적용됩니다.
기존 설치된 1.2.0의 저장 방식이 원격으로 변경되지는 않습니다.

앱 제거 또는 앱 데이터 초기화는 Android 내부 데이터를 삭제합니다.
Android Auto Backup과 기기 전송 규칙을 준비했으며, 복원은 기기 설정,
백업 실행 시점, 계정 및 OS 상태에 따라 달라집니다.
Android 앱 백업 한도는 앱당 25MB이고 현재본과 이전본의 합계가 이 범위에 들어야 합니다.
확실하게 이전하려면 제거 전에 앱의 데이터 관리에서 JSON을 다운로드 폴더에 저장하고
재설치 후 같은 JSON을 복원합니다. 웹 브라우저 데이터도 사이트 데이터 삭제 시 사라질 수 있습니다.

Android 공식 안내
https://developer.android.com/identity/data/autobackup?hl=ko

## 테스트 상태

브랜드·차종 등록, 사진 표시·사진 선택 어댑터, 정비 기록·주기 계산,
비용 집계, JSON 선택·복원, CSV 내보내기, 예전 JSON 변환,
손상 저장본 복구와 Android 브리지 저장 경로를 자동 검사합니다.
개발 서버의 정적 파일 제공과 파일 변경 알림도 검사합니다.
Android Java 모듈은 컴파일 검사하며 센서와 OS 자동 복원은 실기기 확인 대상으로 남습니다.
현재 작업에서는 웹 실행과 소스 준비를 수행하며 새 APK 제작은 별도 요청으로 진행합니다.

## 기존 Android 배포 기록

Android v1.2.0에 대해 이 저장소에 보관하던 빌드 정보입니다.

- 빌드 보관일: 2026-11-18
- APK 파일명: `Chagonote-1.2.0.apk`
- 크기: 15,186,549 bytes
- SHA-256: `c6747b4a0c90d1d76563535aeea8d5870e273c4d6a4794e8219adaf26e00adad`
