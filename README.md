# GitHub Blog Admin

GitHub Pages/Jekyll 블로그의 Markdown 글을 브라우저에서 작성하고 GitHub에 바로 저장하는 React 관리자 앱입니다. 별도 서버나 외부 CMS 없이 동작합니다.

- 글 파일: 대상 블로그 저장소의 `_posts/*.md`
- 이미지: 대상 블로그 저장소의 `assets/posts/<slug>/`
- 저장 방식: GitHub REST API를 통해 commit 생성
- 에디터: WYSIWYG로 작성하고 Markdown으로 저장

## 1. 준비물

필요한 것은 다음과 같습니다.

- GitHub 계정
- 관리할 Jekyll/GitHub Pages 블로그 저장소
- Node.js LTS와 npm
- Git
- GitHub fine-grained personal access token

현재 기본 대상 값은 화면에서 수정할 수 있습니다. 예를 들어 실제 블로그가 `whitewise95/whitewise95.github.io` 저장소의 `master` 브랜치라면 로그인 화면에 아래와 같이 입력합니다.

| 항목 | 값 |
| --- | --- |
| Owner | `whitewise95` |
| Repository | `whitewise95.github.io` |
| Branch | `master` |

## 2. Node.js와 npm 설치

터미널에서 먼저 확인합니다.

```bash
node -v
npm -v
git --version
```

`npm: command not found`가 나오면 Node.js가 설치되지 않은 상태입니다. macOS에서는 Homebrew가 없어도 설치할 수 있습니다.

1. [Node.js 다운로드 페이지](https://nodejs.org/en/download)에서 LTS macOS Installer를 내려받습니다.
2. 설치 파일을 실행해 Node.js를 설치합니다. npm도 함께 설치됩니다.
3. 터미널을 새로 열고 다시 확인합니다.

```bash
node -v
npm -v
```

## 3. 소스 코드 내려받기

SSH 키가 GitHub에 연결되어 있다면:

```bash
git clone git@github.com:whitewise95/github-io-editor.git
cd github-io-editor
```

SSH 설정이 없다면 HTTPS로 받을 수 있습니다.

```bash
git clone https://github.com/whitewise95/github-io-editor.git
cd github-io-editor
```

이미 내려받은 폴더가 있다면 해당 폴더로 이동하면 됩니다.

```bash
cd /Users/baeghyeonmyeong/Documents/blog-admin
```

## 4. 패키지 설치

프로젝트 폴더에서 실행합니다.

```bash
npm install
```

설치가 꼬여 `@rollup/rollup-darwin-arm64` 또는 Rollup native module 오류가 발생한다면 의존성을 새로 설치합니다.

```bash
rm -rf node_modules package-lock.json
npm install
```

`package-lock.json`도 새로 작성되므로, 이 명령은 패키지 설치 문제를 해결할 때만 사용합니다.

## 5. 로컬에서 실행

```bash
npm run dev
```

터미널에 표시되는 주소를 브라우저에서 엽니다. 보통 아래 주소입니다.

```text
http://localhost:5173
```

프로덕션 빌드를 확인하려면:

```bash
npm run build
npm run preview
```

테스트를 실행하려면:

```bash
npm test
```

## 6. 관리할 블로그 저장소 준비

앱은 대상 저장소에서 다음 구조를 사용합니다.

```text
whitewise95.github.io/
├── _posts/
│   └── 2026-04-09-java-25-major-changes.md
└── assets/
    └── posts/
        └── java-25-major-changes/
            └── cover.png
```

기존 글의 front matter는 아래 Jekyll 형식을 기준으로 읽고 저장합니다.

```yaml
---
layout: post
title: "Java 25 주요 변경사항"
date: 2026-04-09 00:00:00 +0900
categories: [Java]
tags: [java, java-25, release-notes]
permalink: /java/java-25-major-changes/
---
```

중요한 점:

- 카테고리는 `categories: [Java]`처럼 배열 형태로 저장됩니다.
- 태그는 `tags: [java, java-25]`처럼 배열 형태로 저장됩니다.
- 기존 글을 편집할 때 `layout`, `date`, `permalink` 구조를 유지합니다.
- 새 글은 `_posts/YYYY-MM-DD-slug.md` 경로에 생성됩니다.

## 7. GitHub Token 만들기

이 앱은 사용자의 브라우저에서 GitHub API를 직접 호출하므로, 글과 이미지를 저장할 권한이 있는 토큰이 필요합니다.

1. GitHub에 로그인합니다.
2. 오른쪽 위 프로필 메뉴에서 `Settings`로 이동합니다.
3. `Developer settings` > `Personal access tokens` > `Fine-grained tokens`로 이동합니다.
4. `Generate new token`을 선택합니다.
5. 토큰 이름과 만료일을 정합니다. 개인용이라도 만료일을 설정하는 것을 권장합니다.
6. `Repository access`에서 관리할 블로그 저장소만 선택합니다. 예: `whitewise95.github.io`
7. `Repository permissions`에서 `Contents`를 `Read and write`로 설정합니다.
8. 토큰을 생성한 뒤 즉시 복사합니다. GitHub는 이후 토큰 원문을 다시 보여주지 않습니다.

앱이 사용하는 GitHub API는 `_posts` 목록 조회, Markdown 파일 읽기/저장/삭제, 이미지 파일 업로드입니다. GitHub 문서에 따르면 repository contents 조회는 `Contents: read`, 파일 생성·수정·삭제에는 `Contents: write` 권한이 필요합니다.

공식 문서:

- [GitHub personal access token 관리](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
- [Repository contents REST API](https://docs.github.com/en/rest/repos/contents)

## 8. 앱에 연결하기

앱 상단 로그인 영역에 다음 값을 입력합니다.

| 입력란 | 설명 | 예시 |
| --- | --- | --- |
| GitHub Token | 앞 단계에서 만든 fine-grained token | `github_pat_...` |
| Owner | 블로그 저장소의 GitHub 사용자명 | `whitewise95` |
| Repository | 편집할 블로그 저장소명 | `whitewise95.github.io` |
| Branch | 글이 저장된 브랜치 | `master` |
| 이 기기에 저장 | 브라우저를 닫은 뒤에도 로그인 정보를 기억할지 여부 | 선택 가능 |

`연결` 버튼을 누르면 앱이 저장소 접근 가능 여부를 확인하고 `_posts` 폴더의 글을 불러옵니다.

주의:

- `Repository`에는 이 관리자 앱 저장소인 `github-io-editor`가 아니라 실제 블로그 저장소를 입력해야 합니다.
- 브랜치명이 실제 저장소와 다르면 글 목록 조회가 실패합니다. `main`인지 `master`인지 확인하세요.

## 9. 토큰 보관 방식과 보안

`이 기기에 저장`을 선택하면 토큰, 저장소, 브랜치 정보가 브라우저의 `localStorage`에 저장됩니다. 선택하지 않으면 현재 탭 세션 동안 `sessionStorage`에 저장됩니다.

개인 컴퓨터에서만 저장 옵션을 사용하세요. 브라우저에 악성 스크립트가 실행되거나, 다른 사람이 해당 브라우저 프로필에 접근할 수 있으면 저장된 토큰도 노출될 수 있습니다.

안전하게 사용하려면:

- 토큰 권한은 대상 블로그 저장소의 `Contents: Read and write`만 부여합니다.
- 만료일이 있는 fine-grained token을 사용합니다.
- 공용 PC에서는 `이 기기에 저장`을 선택하지 않습니다.
- 사용 후에는 앱의 `토큰 삭제` 버튼을 누릅니다.
- 토큰을 소스 코드, `.env`, commit, 캡처 이미지에 넣지 않습니다.

## 10. 기존 글 편집하기

1. 연결이 완료되면 왼쪽 글 목록에서 글을 선택합니다.
2. 상단에서 제목, slug, 카테고리, 태그를 확인합니다.
3. 본문은 WYSIWYG 에디터에서 일반 블로그 편집기처럼 작성합니다.
4. 필요한 경우 `미리보기` 버튼을 눌러 Markdown 렌더링 결과를 확인합니다.
5. `저장` 버튼을 누릅니다.

저장하면 해당 Markdown 파일이 대상 블로그 저장소에 commit됩니다. 글 본문은 Markdown으로 저장되며, 카테고리와 태그는 기존 Jekyll 배열 형식을 유지합니다.

## 11. 새 글 작성하기

1. 오른쪽 위 `새 글` 버튼을 누릅니다.
2. 제목을 입력합니다.
3. `Slug`에 URL과 파일명으로 사용할 영문 식별자를 입력합니다.
4. 카테고리를 선택합니다.
5. 태그를 쉼표(`,`)로 구분해 입력합니다.
6. 본문을 작성하고 `저장`을 누릅니다.

예:

| 항목 | 입력 예시 |
| --- | --- |
| 제목 | `Spring Batch 성능 튜닝` |
| Slug | `spring-batch-performance-tuning` |
| 카테고리 | `Spring Batch` |
| 태그 | `spring-batch, performance, chunk` |

저장 파일 경로 예시:

```text
_posts/2026-05-25-spring-batch-performance-tuning.md
```

## 12. 태그와 카테고리

카테고리 선택값은 저장 시 Jekyll 배열 형식으로 변환됩니다.

| 화면 선택값 | 저장되는 front matter |
| --- | --- |
| Java | `categories: [Java]` |
| Spring Batch | `categories: [SpringBatch]` |
| Spring AI | `categories: [SpringAI]` |
| Company Life | `categories: [CompanyLife]` |
| Etc | `categories: [Etc]` |

태그는 입력창에서 쉼표로 구분합니다.

```text
java, java-25, release-notes
```

입력한 태그는 화면에 칩으로 나뉘어 보이며, 저장 시 다음처럼 변환됩니다.

```yaml
tags: [java, java-25, release-notes]
```

## 13. 이미지 업로드

1. 먼저 글의 slug를 확정합니다.
2. 에디터 위의 `이미지` 버튼을 누릅니다.
3. 이미지 파일을 선택합니다.
4. 앱이 GitHub 저장소에 이미지를 업로드하고 본문에 Markdown 이미지 문법을 삽입합니다.

업로드 경로 예시:

```text
assets/posts/spring-batch-performance-tuning/diagram.png
```

본문에 삽입되는 Markdown:

```md
![diagram.png](/assets/posts/spring-batch-performance-tuning/diagram.png)
```

이미지 업로드 후 slug를 바꾸면 이미 업로드된 이미지 폴더명은 자동으로 이동하지 않습니다. 따라서 이미지를 올리기 전에 slug를 먼저 확정하는 것이 좋습니다.

## 14. 글 삭제

1. 삭제하려는 글을 선택합니다.
2. `삭제` 버튼을 누릅니다.
3. 확인 창에서 삭제를 승인합니다.

이미 GitHub에 저장된 글이라면 Markdown 파일 삭제 commit이 생성됩니다. 현재 이미지 파일은 글 삭제 시 자동으로 함께 삭제되지 않으므로, 불필요한 이미지는 GitHub 저장소에서 별도로 정리해야 합니다.

## 15. GitHub에서 반영 확인하기

글을 저장한 뒤 대상 블로그 저장소에서 확인합니다.

1. GitHub에서 블로그 저장소를 엽니다.
2. 설정한 브랜치(`master` 또는 `main`)로 이동합니다.
3. `_posts` 폴더에서 저장한 Markdown 파일을 엽니다.
4. front matter와 본문이 원하는 형태인지 확인합니다.
5. GitHub Pages 빌드가 구성되어 있다면 Actions 또는 배포 페이지에서 반영 상태를 확인합니다.

## 16. 자주 발생하는 문제

### `npm: command not found`

Node.js가 설치되지 않았습니다. [Node.js 다운로드 페이지](https://nodejs.org/en/download)에서 LTS 설치 파일을 설치한 뒤 터미널을 새로 여세요.

### `brew: command not found`

Homebrew가 설치되지 않은 상태입니다. 이 프로젝트 실행에 Homebrew는 필수가 아닙니다. Node.js 공식 설치 파일로 npm을 설치할 수 있습니다.

### `404 (Not Found)` 또는 `_posts 폴더를 찾지 못했습니다`

다음을 확인하세요.

- `Repository`가 관리자 앱 저장소가 아니라 블로그 저장소인지
- `Branch` 값이 실제 브랜치명과 같은지
- 대상 저장소에 `_posts` 폴더가 존재하는지
- 토큰이 해당 저장소에 접근 가능한지

### `Buffer is not defined`

브라우저에서 Node.js 전용 Markdown parser를 사용했을 때 발생할 수 있는 오류입니다. 현재 앱은 브라우저용 front matter 처리 로직을 사용하도록 구현되어 있습니다. 오래된 코드가 실행 중이라면 최신 소스를 다시 내려받고 `npm install` 후 재실행하세요.

### `Illegal invocation`

브라우저의 `fetch` 호출 바인딩 문제로 발생할 수 있습니다. 최신 소스에서는 `globalThis.fetch`를 감싸서 호출합니다. 최신 코드로 실행 중인지 확인하세요.

### `@rollup/rollup-darwin-arm64` 오류

macOS에서 선택적 의존성 설치나 네이티브 모듈 상태가 꼬인 경우 발생할 수 있습니다.

```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### 글 목록은 불러오는데 카테고리가 맞지 않음

기존 글의 front matter가 다음 중 하나인지 확인합니다.

```yaml
categories: [Java]
tags: [java, java-25]
```

앱은 `categories`, `tags`, 파일명과 slug를 이용해 표시 카테고리를 매칭합니다.

## 17. 배포하기

로컬에서만 사용할 수도 있고, Vercel 같은 정적 호스팅에 배포할 수도 있습니다.

빌드 명령:

```bash
npm run build
```

정적 결과물 폴더:

```text
dist/
```

Vercel에 배포할 경우:

1. 이 관리자 앱 저장소 `github-io-editor`를 Vercel 프로젝트로 가져옵니다.
2. Framework Preset은 `Vite`를 사용합니다.
3. Build Command는 `npm run build`를 사용합니다.
4. Output Directory는 `dist`를 사용합니다.
5. 배포된 관리자 화면에서 토큰과 대상 블로그 저장소 정보를 입력합니다.

현재 구현은 토큰을 빌드 환경변수에서 읽지 않고, 브라우저 화면에서 입력해 저장합니다. 토큰을 Vercel 환경변수나 GitHub 저장소 소스에 넣지 마세요.

## 18. 프로젝트 구조

```text
src/
├── components/
│   ├── AuthPanel.tsx       # GitHub token/저장소/브랜치 연결
│   ├── EditorPanel.tsx     # 글 메타데이터, WYSIWYG 작성, 이미지 업로드
│   └── PostList.tsx        # _posts 글 목록
├── lib/
│   ├── frontMatter.ts      # Jekyll front matter 파싱/저장
│   ├── githubClient.ts     # GitHub REST API 요청
│   ├── paths.ts            # 글/이미지 저장 경로 생성
│   ├── postRepository.ts   # 글 조회/저장/삭제/이미지 업로드
│   └── tokenStorage.ts     # 브라우저 토큰 보관
├── App.tsx
├── main.tsx
└── styles.css
```

## 19. 개발 명령 요약

| 명령어 | 설명 |
| --- | --- |
| `npm install` | 패키지 설치 |
| `npm run dev` | 로컬 개발 서버 실행 |
| `npm test` | 테스트 실행 |
| `npm run build` | 배포용 빌드 |
| `npm run preview` | 빌드 결과 로컬 확인 |

## 20. 동작 방식 요약

```text
브라우저에서 토큰/저장소/브랜치 입력
        ↓
GitHub API로 _posts/*.md 조회
        ↓
WYSIWYG 에디터에서 글 작성
        ↓
Jekyll front matter + Markdown 본문 생성
        ↓
GitHub API로 Markdown/이미지 commit
        ↓
GitHub Pages 블로그에 배포 반영
```

이 앱은 React에서 직접 GitHub 저장소의 Markdown과 이미지를 관리합니다.
