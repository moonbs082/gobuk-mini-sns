import BodyPart from './body-part.jsx';

/**
 * 손가락 4개 (검지 → 새끼). x 는 왼손 기준(엄지 쪽 = +x), l1 · l2 = 첫째 · 둘째 마디 길이
 * 손바닥(+z) 쪽으로 굽고, 손끝은 -y 방향으로 뻗는다.
 */
const FINGERS = [
  { x: 0.027, l1: 0.042, l2: 0.032 },
  { x: 0.009, l1: 0.047, l2: 0.035 },
  { x: -0.009, l1: 0.044, l2: 0.033 },
  { x: -0.026, l1: 0.036, l2: 0.027 },
];

/** 손 모양별 손가락 굽힘(라디안, 음수 = 손바닥 쪽) · 엄지 각도 */
const HAND_SHAPES = {
  /** 바 · 덤벨을 감아쥔 손 */
  grip: { curl: [-1.35, -1.25], spread: 0, thumb: [-1.05, 0.35], thumbCurl: -0.6 },
  /** 힘을 뺀 자연스러운 손 */
  relaxed: { curl: [-0.4, -0.35], spread: 0.04, thumb: [-0.45, 0.55], thumbCurl: -0.25 },
  /** 바닥을 짚은 손바닥 (손가락을 펴고 살짝 벌림) */
  flat: { curl: [-0.04, -0.03], spread: 0.1, thumb: [-0.15, 0.85], thumbCurl: -0.05 },
};

/** 손가락 굵기 · 도형 분할 수 (작은 조각이라 분할을 적당히 줄여 성능을 지킨다) */
const FINGER_RADIUS = 0.0085;
const SEGMENT_ARGS = (radius, length) => [radius, radius * 0.95, length, 12, 1];
const KNUCKLE_ARGS = (radius) => [radius, 12, 8];

/**
 * Finger 조각 - 두 마디 손가락 (마디마다 굽힘)
 * @param {number} length1 - 첫째 마디 길이
 * @param {number} length2 - 둘째 마디 길이
 * @param {number[]} curl - [첫째, 둘째] 마디 굽힘
 * @param {number} radius - 손가락 굵기
 * @returns {JSX.Element}
 */
function renderFinger(length1, length2, curl, radius) {
  return (
    <group rotation={ [curl[0], 0, 0] }>
      <BodyPart args={ KNUCKLE_ARGS(radius * 1.1) } />
      <BodyPart shape="cylinder" args={ SEGMENT_ARGS(radius, length1) } position={ [0, -length1 / 2, 0] } />
      <group position={ [0, -length1, 0] } rotation={ [curl[1], 0, 0] }>
        <BodyPart args={ KNUCKLE_ARGS(radius) } />
        <BodyPart shape="cylinder" args={ SEGMENT_ARGS(radius * 0.92, length2) } position={ [0, -length2 / 2, 0] } />
        <BodyPart args={ KNUCKLE_ARGS(radius * 0.9) } position={ [0, -length2, 0] } />
      </group>
    </group>
  );
}

/**
 * MannequinHand 컴포넌트 (R3F Canvas 내부 전용)
 * 손바닥 + 손가락 4개 + 엄지로 된 마네킹 손. 손목 관절 group 안에 넣어 쓴다.
 * 손바닥은 +z, 손끝은 -y 방향. 엄지는 왼손 기준 +x (오른손은 좌우 반전).
 *
 * Props:
 * @param {number} side - 왼손 1 / 오른손 -1 [Required]
 * @param {string} handPose - 'grip' | 'relaxed' | 'flat' [Optional, 기본값: 'relaxed']
 *
 * Example usage:
 * <MannequinHand side={ 1 } handPose="grip" />
 */
function MannequinHand({ side, handPose = 'relaxed' }) {
  const shape = HAND_SHAPES[handPose] ?? HAND_SHAPES.relaxed;

  return (
    <group>
      {/* 손목 · 손바닥 · 손등 */}
      <BodyPart args={ [1, 12, 8] } scale={ [0.03, 0.02, 0.02] } position={ [0, -0.005, 0] } />
      <BodyPart args={ [1, 24, 16] } scale={ [0.042, 0.052, 0.019] } position={ [0, -0.05, 0] } />

      {/* 손가락 4개 */}
      { FINGERS.map((finger, index) => (
        <group
          key={ finger.x }
          position={ [side * finger.x, -0.095, 0.002] }
          rotation={ [0, 0, side * (index - 1.5) * -shape.spread] }
        >
          { renderFinger(finger.l1, finger.l2, shape.curl, FINGER_RADIUS) }
        </group>
      )) }

      {/* 엄지: 손바닥 옆에서 바깥 · 앞쪽으로 */}
      <group position={ [side * 0.033, -0.03, 0.01] } rotation={ [shape.thumb[0], 0, side * shape.thumb[1]] }>
        { renderFinger(0.034, 0.03, [0, shape.thumbCurl], FINGER_RADIUS * 1.15) }
      </group>
    </group>
  );
}

export default MannequinHand;
