/**
 * 스트레칭 종목 데이터
 * - 운동 전(warmUp): 몸을 데우는 동적 스트레칭
 * - 운동 후(coolDown): 근육을 풀어주는 정적 스트레칭
 * - 3D 자세는 stretch-poses.js 에 같은 id 로 들어 있다.
 */

export const STRETCHES = {
  'arm-circles': { name: '팔 크게 돌리기', prescription: '앞·뒤 10회씩' },
  'arm-swing-open': { name: '팔 벌려 가슴 열기', prescription: '15회' },
  'bodyweight-squat': { name: '맨몸 스쿼트', prescription: '15회' },
  'leg-swing': { name: '다리 앞뒤로 흔들기', prescription: '좌우 10회씩' },
  'glute-bridge': { name: '글루트 브릿지', prescription: '15회' },
  'torso-twist': { name: '서서 몸통 돌리기', prescription: '좌우 10회씩' },
  'cat-cow': { name: '고양이 자세 스트레칭', prescription: '10회' },
  'chest-opener': { name: '등 뒤 깍지 끼고 가슴 열기', prescription: '30초 × 2회' },
  'child-pose': { name: '아기 자세(차일드 포즈)', prescription: '30초' },
  'cross-body-shoulder': { name: '팔 가로로 당기기', prescription: '좌우 20초씩' },
  'overhead-triceps': { name: '머리 뒤 삼두 스트레칭', prescription: '좌우 20초씩' },
  cobra: { name: '코브라 자세', prescription: '30초' },
  'quad-stretch': { name: '서서 허벅지 앞쪽 당기기', prescription: '좌우 30초씩' },
  'hamstring-stretch': { name: '앉아서 햄스트링 늘리기', prescription: '30초' },
  'figure-four': { name: '누워서 4자 엉덩이 스트레칭', prescription: '좌우 30초씩' },
};

/** 부위별 운동 전 · 운동 후 스트레칭 id */
const PART_STRETCH_IDS = {
  chest: { warmUp: ['arm-circles', 'arm-swing-open'], coolDown: ['chest-opener', 'cross-body-shoulder'] },
  back: { warmUp: ['cat-cow', 'arm-swing-open'], coolDown: ['child-pose', 'cobra'] },
  shoulder: { warmUp: ['arm-circles', 'arm-swing-open'], coolDown: ['cross-body-shoulder', 'overhead-triceps'] },
  arm: { warmUp: ['arm-circles', 'arm-swing-open'], coolDown: ['overhead-triceps', 'chest-opener'] },
  core: { warmUp: ['cat-cow', 'torso-twist'], coolDown: ['cobra', 'child-pose'] },
  leg: { warmUp: ['bodyweight-squat', 'leg-swing'], coolDown: ['quad-stretch', 'hamstring-stretch'] },
  glute: { warmUp: ['glute-bridge', 'bodyweight-squat'], coolDown: ['figure-four', 'hamstring-stretch'] },
};

/** 부위를 고르지 않았을 때 쓰는 기본 부위 */
const DEFAULT_PARTS = ['chest', 'back', 'leg'];

/**
 * id 목록 → 스트레칭 항목 목록
 * @param {string[]} ids - 스트레칭 id 목록
 * @returns {Array<{ id: string, name: string, prescription: string }>}
 */
function toStretchItems(ids) {
  return ids.map((id) => ({ id, ...STRETCHES[id] }));
}

/**
 * 부위 하나의 운동 전 · 후 스트레칭
 * @param {string} part - 부위 값
 * @returns {{ warmUp: object[], coolDown: object[] }}
 */
export function getPartStretches(part) {
  const ids = PART_STRETCH_IDS[part] ?? { warmUp: [], coolDown: [] };
  return { warmUp: toStretchItems(ids.warmUp), coolDown: toStretchItems(ids.coolDown) };
}

/**
 * 여러 부위의 운동 전 · 후 스트레칭 (겹치는 종목은 한 번만)
 * @param {string[]} parts - 부위 값 목록
 * @returns {{ warmUp: object[], coolDown: object[] }}
 */
export function getStretchesForParts(parts) {
  const targetParts = parts && parts.length > 0 ? parts : DEFAULT_PARTS;
  const collect = (type) => [...new Set(targetParts.flatMap((part) => PART_STRETCH_IDS[part]?.[type] ?? []))];
  return { warmUp: toStretchItems(collect('warmUp')), coolDown: toStretchItems(collect('coolDown')) };
}
