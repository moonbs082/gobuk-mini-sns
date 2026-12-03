/**
 * mini_sns 화면 경로 기준점
 * - 독립 사이트(https://moonbs082.github.io/gobuk-mini-sns/)로 분리되어 루트('')에서 동작한다.
 */
export const MINI_SNS_BASE = '';

/**
 * mini_sns 내부 경로('/posts')를 실제 라우터 경로로 변환
 * @param {string} path - mini_sns 내부 경로
 * @returns {string}
 */
export function toMiniSnsPath(path) {
  if (path === '/') {
    return MINI_SNS_BASE || '/';
  }
  return `${MINI_SNS_BASE}${path}`;
}

/**
 * 실제 라우터 경로를 mini_sns 내부 경로('/posts')로 변환
 * @param {string} pathname - 실제 라우터 경로
 * @returns {string}
 */
export function fromMiniSnsPath(pathname) {
  if (!pathname.startsWith(MINI_SNS_BASE)) {
    return pathname;
  }
  return pathname.slice(MINI_SNS_BASE.length) || '/';
}
