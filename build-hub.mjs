// 배포된 시안 모아보기(hub.html) 생성기
// 사용: preview 폴더에서 `node build-hub.mjs` → hub.html 갱신 → 커밋·푸시
// 데이터 = git 에 올라간 *.html 전부(제목·처음 올린 날·마지막 수정일). 새 파일은 자동으로 잡힌다.
// 주제 분류는 아래 TOPICS 규칙, 제목이 애매한 파일은 TITLE_OVERRIDES 로 보정. 규칙에 안 걸리면 "미분류".
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const BASE = 'https://youngjunkwon-cyber.github.io/kbs-ho-preview/';
const OUT = 'hub.html';
const git = (cmd) => execSync(`git ${cmd}`, { cwd: ROOT, encoding: 'utf8' }).trim();

const TOPICS = [
  ['로그인 보안', /^sec-/],
  ['운영시간', /^(bo-operating-hours|qa-operating-hours|store-hours)/],
  ['통합인박스', /^(ib-|inbox|qa-inbox)/],
  ['알리페이 채널', /(alipay|^int-al-)/],
  ['상품 예약', /^(pb-|int-pb-|product-booking|qa-product-booking|int-booking|qa-integrated|booking-|bc-|alimtalk-)/],
  ['구글 로그인', /(google-login|login-google|^gl-)/],
  ['칼럼·매거진', /^(frase-|column-|store-column|magazine-)/],
  ['HOST 공지', /^(notice|nt-|qa-notice)/],
  ['FO 탐색', /^(fo-catalog|qa-fo-|fo-v18)/],
  ['스토어 상세 v3', /^(index|spec|decisions|fo-store-detail|host-gallery|host-store-settings|bo-store-translation|bo-lnb-common-options)\.html$/],
  ['몽골어 상품', /^kbs-mn/],
  ['리포트·분석', /^(dwell-report|btn-clicks|survey-email|geo-seo-survey)/],
  ['입점·약관', /^(merchant-contract|legal\/)/],
  ['가이드·도구', /(guide|option-editor)/],
];

const TITLE_OVERRIDES = {
  'sec-lock-host-login.html': '로그인 제한 · 입점사 화면',
  'sec-lock-host-fail.html': '로그인 실패 횟수 · 입점사 화면',
  'sec-lock-bo-fail.html': '로그인 실패 횟수 · 어드민 화면',
  'sec-lock-bo-login.html': '로그인 제한 · 어드민 화면',
  'frase-bo-column-detail.html': '칼럼 상세 · 어드민',
  'frase-bo-column-list.html': '칼럼 목록 · 어드민',
  'frase-bo-magazine-edit.html': '매거진 편집 · 어드민',
  'frase-bo-magazine-list.html': '매거진 목록 · 어드민',
  'frase-bo-magazine-preview.html': '매거진 미리보기 · 어드민',
  'frase-host-column-edit.html': '칼럼 편집 · 입점사',
  'frase-host-column-list.html': '칼럼 목록 · 입점사',
  'frase-host-column-preview.html': '칼럼 미리보기 · 입점사',
  'gl-bo.html': '구글 로그인 · 어드민 화면',
  'gl-proto.html': '구글 로그인 프로토타입',
  'bc-bo.html': '예약 캘린더 · 운영사 화면',
  'bc-host.html': '예약 캘린더 · 입점사 화면',
  'pb-bo.html': '상품 예약 · 운영사 화면',
  'pb-fo.html': '상품 예약 · 고객 화면',
  'pb-host.html': '상품 예약 · 입점사 화면',
  'int-pb-bo.html': '상품 예약 · 운영사 화면 (통합본)',
  'int-pb-fo.html': '상품 예약 · 고객 화면 (통합본)',
  'int-pb-host.html': '상품 예약 · 입점사 화면 (통합본)',
  'fo-catalog-explore.html': 'FO 탐색 화면',
  'nt-bo.html': 'HOST 공지 · 운영사 화면',
  'nt-host.html': 'HOST 공지 · 입점사 화면',
  'notice.html': 'HOST 공지 팝업·노출 대상 시안',
};

// 한 작업의 여러 화면은 대표 페이지 밑 하위로 묶는다. 대표 = 보통 검수 콘솔(화면을 다 품고 있음).
// { 대표파일: [하위파일...] }. 여기 없는 파일은 단독 줄.
const GROUPS = {
  'inbox.html': ['ib-bo.html', 'ib-mgmt.html', 'ib-cust.html', 'ib-stat-cc.html', 'ib-stat-si.html', 'inbox-layouts.html', 'qa-inbox.html'],
  'qa-alipay-channel-split.html': ['alipay-cs-admin.html', 'alipay-cs-ops-admin.html', 'alipay-cs-ops-host.html'],
  'qa-alipay-member.html': ['alipay-mb-member.html'],
  'qa-alipay-channel.html': ['bo-alipay-channel.html', 'alipay-member.html', 'alipay-ops-admin.html', 'alipay-ops-host.html', 'review-alipay-channel.html'],
  'qa-integrated.html': ['int-booking.html', 'int-pb-bo.html', 'int-pb-host.html', 'int-pb-fo.html', 'int-al-admin.html', 'int-al-ops-admin.html', 'int-al-ops-host.html', 'int-al-member.html'],
  'qa-product-booking.html': ['product-booking.html', 'pb-bo.html', 'pb-host.html', 'pb-fo.html'],
  'booking-calendar.html': ['bc-bo.html', 'bc-host.html'],
  'qa-notice.html': ['notice.html', 'nt-bo.html', 'nt-host.html'],
  'qa-google-login.html': ['gl-proto.html', 'gl-bo.html', 'review-google-login.html', 'fo-google-login-v2.html', 'fo-login-google.html', 'login-google-screens.html'],
  'qa-operating-hours.html': ['bo-operating-hours.html', 'store-hours.html'],
  'frase-score-panel.html': ['frase-bo-column-list.html', 'frase-bo-column-detail.html', 'frase-bo-magazine-list.html', 'frase-bo-magazine-edit.html', 'frase-bo-magazine-preview.html', 'frase-host-column-list.html', 'frase-host-column-edit.html', 'frase-host-column-preview.html'],
  'qa-fo-catalog-explore.html': ['fo-catalog-explore.html', 'fo-catalog-explore-spec.html'],
  'qa-fo-figma-v18.html': ['fo-v18-screens.html'],
  'index.html': ['spec.html', 'decisions.html', 'fo-store-detail.html', 'host-store-settings.html', 'host-gallery.html', 'bo-store-translation.html', 'bo-lnb-common-options.html'],
  'kbs-mn.html': ['kbs-mn-verify.html', 'kbs-mn-designer.html'],
  'legal/terms.html': ['legal/privacy.html'],
  'alimtalk-setup.html': ['alimtalk-setup-prd.html'],
};
// 묶음 대표 줄에 보일 작업 이름 (없으면 대표 페이지 제목)
const GROUP_NAMES = {
  'inbox.html': '통합인박스 1차',
  'qa-alipay-channel-split.html': '알리페이 채널 분리',
  'qa-alipay-member.html': '알리페이 회원연동',
  'qa-alipay-channel.html': '알리페이 채널 분기 (통합 전)',
  'qa-integrated.html': '알리페이 + 상품 예약 통합본',
  'qa-product-booking.html': '상품 예약 선행 배포',
  'booking-calendar.html': '예약 캘린더 보기',
  'qa-notice.html': 'HOST 공지 팝업·노출 대상',
  'qa-google-login.html': '구글 로그인',
  'qa-operating-hours.html': '운영시간 설정 개선',
  'frase-score-panel.html': '칼럼·매거진 Frase 연동',
  'qa-fo-catalog-explore.html': 'FO 카탈로그·탐색',
  'qa-fo-figma-v18.html': 'FO v1.8 화면',
  'index.html': '스토어 상세 v3',
  'kbs-mn.html': '몽골어 상품 등록',
  'legal/terms.html': '약관 (Terms · Privacy)',
  'alimtalk-setup.html': '예약 알림톡 템플릿 등록',
};
// Flow [KBS] 개발 프로젝트의 업무 그룹(버전) 순서. 2026-11-27 브라우저로 확인한 구조.
// done=true 는 배포 끝난 버전. 목록에서 맨 아래로 가고 흐리게 보인다.
// 순서 = 필터·"버전별" 보기 공통: 최신 버전 → 별도 진행 → 신규 프로젝트 → 백로그 → 완료 버전(최신부터) → Flow 업무 없음. (사용자 지정 2026-11-27)
const FLOW_GROUPS = [
  { id: 'v1.6', label: 'v1.6', when: '2026-12-22 배포', view: 0.5 },
  { id: 'v1.7', label: 'v1.7', when: '배포일 미정', view: 0.7 },
  { id: 'v1.5', label: 'v1.5', when: '배포일 미정', view: 1 },
  { id: '12-10 배포', label: '12-10 배포', when: '', view: 1.5 }, // #3540 전용. 사용자 지시 2026-12-08: 이 업무는 버전 정보를 표기하지 않음
  { id: 'v1.4', label: 'v1.4', when: '2026-12-03 배포', note: '통합인박스 병행', view: 2 },
  { id: '별도 진행', label: '별도 진행', when: '', view: 3 },
  { id: '신규 프로젝트', label: '신규 프로젝트', when: '', view: 4 },
  { id: '백로그', label: '백로그', when: '', view: 5 },
  { id: 'v1.3', label: 'v1.3', when: '2026-11-19 배포', done: true, view: 6 },
  { id: 'v1.2.2', label: 'v1.2.2', when: '2026-11-18 배포', done: true, view: 7 },
  { id: 'v1.2.1', label: 'v1.2.1', when: '2026-11-12 배포', done: true, view: 8 },
  { id: 'v1.2', label: 'v1.2', when: '2026-11-10 배포', done: true, view: 9 },
  { id: 'v1.1.1', label: 'v1.1.1', when: '2026-11-06 배포', done: true, view: 10 },
  { id: 'v1.1', label: 'v1.1', when: '2026-11-05 배포', done: true, view: 11 },
  { id: 'v1.0.1', label: 'v1.0.1', when: '2026-11-04 배포', done: true, view: 12 },
  { id: '', label: 'Flow 업무 없음', when: '문서·리포트·도구', view: 13 },
];
// 묶음 대표 → Flow 업무 (그룹, 업무 제목, 상태). 새 작업이 Flow에 올라가면 여기 한 줄.
const FLOW = {
  'inbox.html': ['별도 진행', '통합인박스 구축(내부 검증용)', '진행'],
  'qa-alipay-channel-split.html': ['v1.4', '알리페이 채널 분리 관리', '진행'],
  'qa-operating-hours.html': ['백로그', '[FO/HOST] 운영시간 - 자정 넘어 끝나는 영업시간 처리', '대기'],
  'qa-alipay-member.html': ['별도 진행', '회원정보 연동 및 알리페이 홍콩 연동', '진행'],
  'frase-score-panel.html': ['v1.6', '칼럼·매거진 최적화 점수', '진행'],
  'qa-fo-catalog-explore.html': ['v1.5', '카탈로그 개편', '진행'],
  'qa-fo-figma-v18.html': ['v1.5', '카탈로그 개편', '진행'],
  'qa-notice.html': ['v1.6', '[HOST] 공지사항 - 팝업과 배너 기능 추가', '개발 요청'],
  'booking-calendar.html': ['백로그', '[BO/HOST] 예약 현황·예약 관리 - 캘린더 보기 추가', '진행'],
  'qa-product-booking.html': ['v1.3', '[공통] 상품 예약 기능 개발', '완료'],
  'qa-integrated.html': ['v1.3', '[공통] 상품 예약 기능 개발', '완료'],
  'qa-google-login.html': ['v1.3', '[공통] 간편로그인(구글) 기능 개발', '완료'],
  'index.html': ['v1.3', '[FO] 스토어 상세페이지 UI 변경', '완료'],
  'legal/terms.html': ['v1.3', '[FO] 약관 - 이용약관·개인정보 처리방침 개정본으로 변경', '완료'],
};

// 아티팩트 본을 다시 올린 날(github 커밋보다 늦을 때). 아티팩트를 다시 게시하면 여기 날짜를 고침
const ART_UPDATED = { 'frase-score-panel.html': '2026-12-15' };
// 묶음 대표 → 아티팩트 본 (2026-11-27~ 시안은 아티팩트가 기본, github.io 원본 URL 은 유지)
const ART = 'https://claude.ai/artifact/';
const ARTIFACTS = {
  'sec-login-lock.html': ART + '6afgr2v6fDKiWufKjqsCEd',
  'inbox.html': ART + 'RmQWibgkGLyXDFkEWCxkYx',
  'qa-alipay-channel-split.html': ART + 'SBtgh9CScDXAN44dPGVrfd',
  'qa-alipay-member.html': ART + 'EPux84DPDDgy2w6StKJvVg',
  'frase-score-panel.html': ART + 'FjWCxq1r4QaukuzM7L3uDG',
  'qa-fo-catalog-explore.html': ART + '2DzDruGsxs9vBZjQt69DHf',
  'qa-fo-figma-v18.html': ART + '5zYwLEA99UffeQ18rAF6QT',
  'qa-notice.html': ART + 'RzjDnzNHAULmdqBv5jtxd1',
  'booking-calendar.html': ART + 'BGjPXcdjo483Gf7d6CJYZB',
  'pb-fo.html': ART + 'U4cwL5nrTfF6HGhAKBKXo3',
  'qa-operating-hours.html': ART + 'TTLBNyei75tmDcV8EgpaY2',
};

const PARENT = {};
for (const [p, cs] of Object.entries(GROUPS)) cs.forEach((c) => (PARENT[c] = p));
// 위 목록에 없는 새 파일도 이름 앞부분이 같으면 자동으로 그 묶음 하위로
const PREFIX_GROUPS = [
  [/^sec-lock-/, 'sec-login-lock.html'],
  [/^frase-/, 'frase-score-panel.html'], [/^ib-/, 'inbox.html'], [/^bc-/, 'booking-calendar.html'], [/^nt-/, 'qa-notice.html'],
  [/^pb-/, 'qa-product-booking.html'], [/^int-/, 'qa-integrated.html'], [/^alipay-cs-/, 'qa-alipay-channel-split.html'],
  [/^alipay-mb-/, 'qa-alipay-member.html'], [/^gl-/, 'qa-google-login.html'], [/^kbs-mn/, 'kbs-mn.html'], [/^legal\//, 'legal/terms.html'],
];
const parentOf = (f) => PARENT[f] || (GROUPS[f] ? '' : (PREFIX_GROUPS.find(([re, p]) => re.test(f) && p !== f) || [])[1] || '');

const kindOf =(f, t) =>
  /^qa-|검수/.test(f + t) ? '검수' :
  /^review-|리뷰/.test(f + t) ? '리뷰' :
  /(guide|가이드|안내)/.test(f + t) ? '가이드' :
  /(report|분석|survey|서베이|clicks|prd|spec|decisions|PRD|기능정의|확인표|결과)/.test(f + t) ? '문서' : '시안';

const clean = (t) => t.replace(/\s*\(통합인박스 시안\)/, '').replace(/\s*[|·]\s*K-Beauty Station( Admin)?\s*$/i, '').replace(/\s*—\s*KBS (Admin|Host)\s*$/, '').trim();

const staged = new Set(git('diff --cached --name-only').split('\n').filter(Boolean));
const today = new Date().toISOString().slice(0, 10);
const files = git('ls-files "*.html"').split('\n').filter((f) => f && f !== OUT && !f.startsWith('_'));

const items = files.map((f) => {
  const html = readFileSync(join(ROOT, f), 'utf8');
  const raw = (html.match(/<title>([^<]*)/i) || [])[1] || f;
  const title = TITLE_OVERRIDES[f] || clean(raw) || f;
  const log = git(`log --format=%ad --date=short -- "${f}"`).split('\n').filter(Boolean);
  const updated = ART_UPDATED[f] || (staged.has(f) ? today : log[0] || today);
  const created = log[log.length - 1] || today;
  const topic = (TOPICS.find(([, re]) => re.test(f)) || ['미분류'])[0];
  const who = /(host|입점사)/i.test(f + title) ? '입점사' : /(^bo-|-bo\.|admin|운영사|어드민)/i.test(f + title) ? '어드민' : /(^fo-|-fo\.|member|cust|고객|회원|^legal\/|gl-proto)/i.test(f + title) ? '고객' : '';
  const archived = /보관/.test(title);
  return { f, title, topic, who, archived, parent: parentOf(f), art: ARTIFACTS[f] || '', flow: FLOW[f] ? { g: FLOW[f][0], task: FLOW[f][1], st: FLOW[f][2] } : null, group: GROUP_NAMES[f] || '', kind: kindOf(f, title), created, updated, url: BASE + f, commits: log.length };
});

// 저장소에 파일이 없고 아티팩트로만 있는 시안. 다시 만들어도 빠지지 않게 여기 적는다.
// 시안을 고치면 updated 를 그날로 바꾼다. (2026-12-08 추가: #3540 이 목록 재생성 때 빠졌던 문제)
const ARTIFACT_ONLY = [
  { f: '3540-mail-order-broker', title: '#3540 통신판매중개자 의무 시안', topic: '입점·약관', who: '', art: ART + 'Rt4zEXb29q5Hi53or65YUv',
    flow: { g: '12-10 배포', task: '[공통] 통신판매중개자 의무 - 판매자 정보와 중개자 고지 추가', st: '진행' }, group: '통신판매중개자 의무 반영', kind: '시안', created: '2026-12-07', updated: '2026-12-08' },
];
for (const x of ARTIFACT_ONLY) items.push({ archived: false, parent: '', url: '', commits: 0, ...x });

// 하위는 대표와 같은 주제로. 대표 파일이 저장소에 없으면 하위를 단독으로 풀어 둔다.
const byFile = Object.fromEntries(items.map((i) => [i.f, i]));
for (const i of items) {
  if (!i.parent) continue;
  if (byFile[i.parent]) i.topic = byFile[i.parent].topic; else i.parent = '';
}

const order = TOPICS.map(([t]) => t).concat('미분류');
// 시안이 하나도 안 걸린 버전은 목록·필터에서 뺀다 (업무 관리가 아니라 시안 관리라서, 사용자 지시 2026-11-27)
const usedGroups = new Set(items.filter((i) => !i.parent).map((i) => (i.flow ? i.flow.g : '')));
const flowGroups = FLOW_GROUPS.filter((g) => usedGroups.has(g.id));
const data = JSON.stringify({ built: today, items, order, flowGroups });

const tpl = readFileSync(join(ROOT, 'build-hub.template.html'), 'utf8');
writeFileSync(join(ROOT, OUT), tpl.replace('/*__DATA__*/null', data.replace(/</g, '\\u003c')));
console.log(`${OUT}: ${items.length}개`);

// 아티팩트판: `node build-hub.mjs --artifact <저장경로>` → claude.ai 아티팩트로 게시할 파일
const ai = process.argv.indexOf('--artifact');
if (ai > -1) {
  const dest = process.argv[ai + 1];
  const atpl = readFileSync(join(ROOT, 'build-hub.artifact.html'), 'utf8');
  writeFileSync(dest, atpl.replace('/*__DATA__*/null', data.replace(/</g, '\\u003c')));
  console.log(`artifact: ${dest}`);
}
