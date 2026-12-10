import afterImage from '../assets/hero-after.jpg';
import beforeImage from '../assets/hero-before.jpg';

/**
 * 홈 화면 before / <after> 반반 패널 데이터
 * - 넓은 화면: SplitBackground 의 좌우 패널
 * - 좁은 화면: SplitCards 의 카드 두 장
 * 두 곳 모두 같은 데이터를 써서, 패널이 곧 메뉴(바로가기) 역할을 한다.
 */
export const SPLIT_PANELS = [
  {
    key: 'before',
    title: 'before',
    description: '운동을 시작하기 전,\n가늘고 힘없는 몸.',
    path: '/onboarding',
    cta: '신체 분석 시작',
    image: beforeImage,
    edge: 'left',
  },
  {
    key: 'after',
    title: '<after>',
    description: '기록이 쌓여 완성되는\n탄탄한 근육.',
    path: '/workout-log',
    cta: '운동 기록하기',
    image: afterImage,
    edge: 'right',
  },
];
