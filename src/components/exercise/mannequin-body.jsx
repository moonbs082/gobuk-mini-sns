import BodyPart from './body-part.jsx';
import MannequinHand from './mannequin-hand.jsx';
import { CHEST_OFFSET } from '../../utils/limb-ik.js';

/** 좌우 팔 · 다리 (s: 왼쪽 1 / 오른쪽 -1) */
const SIDES = [
  { key: 'l', s: 1 },
  { key: 'r', s: -1 },
];

/** 복근 한 칸 크기 (식스팩) */
const AB_SCALE = [0.034, 0.029, 0.02];
/** 아래 복근 두 줄 (허리 마디 기준 y, z) */
const LOWER_AB_ROWS = [
  { y: 0.03, z: 0.088 },
  { y: 0.1, z: 0.094 },
];
/** 위 복근 두 줄 (가슴 마디 기준 y, z) */
const UPPER_AB_ROWS = [
  { y: -0.03, z: 0.092 },
  { y: 0.035, z: 0.09 },
];
/** 옆구리 톱니근(세라투스) 높이 (가슴 마디 기준) */
const SERRATUS_Y = [0.04, 0.085, 0.13];
/** 발가락 다섯 개 (왼발 기준 x: 엄지가 안쪽 -x, 반지름) */
const TOES = [
  { x: -0.026, r: 0.012 },
  { x: -0.01, r: 0.0095 },
  { x: 0.004, r: 0.009 },
  { x: 0.017, r: 0.0085 },
  { x: 0.029, r: 0.008 },
];

/**
 * MannequinBody 컴포넌트 (R3F Canvas 내부 전용)
 * 해부학 조각상처럼 근육 윤곽이 드러난 3D 사람 마네킹 (키 약 1.8, 골반 중심이 원점).
 * 매끈한 근육 덩어리를 겹쳐 넓은 어깨 · 잘록한 허리(V자), 대흉근, 식스팩, 삼각근, 광배근,
 * 물방울 모양 허벅지 안쪽 근육, 종아리, 얼굴 · 귀, 발가락까지 표현한다.
 * 관절마다 group 을 두고 jointRefs 에 등록해, 바깥(PostureRig)에서 각도를 움직인다.
 * - 몸통은 허리(spine) · 가슴(chest) 두 마디로 나뉘어 등이 부드럽게 휜다.
 * - 손은 손목(wrist) 관절 아래 손바닥 · 손가락 다섯 개로 표현한다.
 * 등록되는 관절: root, spine, chest, head, l/rShoulder, l/rElbow, l/rWrist, l/rGrip, l/rHip, l/rKnee, l/rAnkle
 * 운동에 쓰이는 근육은 주동근(빨강) · 보조근(연한 빨강)으로 칠한다.
 * 근육 이름: chest, shoulders, biceps, triceps, lats, traps, abs, lowerBack, glutes, quads, hamstrings, calves
 *
 * Props:
 * @param {object} jointRefs - 관절 group 을 담을 ref 객체 (useRef({})) [Required]
 * @param {object} muscles - 강조할 근육 { primary: string[], secondary: string[] } [Optional, 기본값: 강조 없음]
 * @param {string} handPose - 손 모양 'grip' | 'relaxed' | 'flat' [Optional, 기본값: 'relaxed']
 *
 * Example usage:
 * <MannequinBody jointRefs={ jointRefs } muscles={{ primary: ['quads'], secondary: ['hamstrings'] }} handPose="grip" />
 */
function MannequinBody({ jointRefs, muscles = {}, handPose = 'relaxed' }) {
  const { primary = [], secondary = [] } = muscles;

  /** 이름으로 관절 group 등록 */
  const bind = (name) => (node) => {
    if (node) jointRefs.current[name] = node;
  };

  /** 근육 이름 → 표면 색 */
  const toneOf = (muscle) => {
    if (primary.includes(muscle)) return 'primary';
    if (secondary.includes(muscle)) return 'secondary';
    return 'base';
  };

  return (
    <group ref={ bind('root') }>
      {/* 골반 · 아랫배 · 엉덩이 */}
      <BodyPart scale={ [0.148, 0.1, 0.105] } position={ [0, -0.01, 0] } />
      <BodyPart scale={ [0.085, 0.06, 0.05] } position={ [0, -0.045, 0.062] } />
      { SIDES.map(({ key, s }) => (
        <group key={ key }>
          <BodyPart scale={ [0.09, 0.105, 0.088] } position={ [s * 0.072, -0.045, -0.062] } tone={ toneOf('glutes') } />
          <BodyPart scale={ [0.045, 0.075, 0.05] } position={ [s * 0.132, -0.03, 0.005] } />
        </group>
      )) }

      {/* 허리 (아래 몸통): 잘록한 허리 · 옆구리 · 아래 복근 · 척추기립근 */}
      <group ref={ bind('spine') } position={ [0, 0.05, 0] }>
        <BodyPart scale={ [0.125, 0.15, 0.094] } position={ [0, 0.1, 0] } />
        <BodyPart scale={ [0.14, 0.075, 0.1] } position={ [0, CHEST_OFFSET, 0] } />
        { SIDES.map(({ key, s }) => (
          <group key={ key }>
            <BodyPart scale={ [0.048, 0.1, 0.07] } position={ [s * 0.095, 0.07, 0.015] } rotation={ [0, 0, s * 0.12] } />
            <BodyPart scale={ [0.034, 0.12, 0.03] } position={ [s * 0.04, 0.1, -0.08] } tone={ toneOf('lowerBack') } />
            { LOWER_AB_ROWS.map(({ y, z }) => (
              <BodyPart key={ y } scale={ AB_SCALE } position={ [s * 0.037, y, z] } tone={ toneOf('abs') } />
            )) }
          </group>
        )) }
        <BodyPart scale={ [0.055, 0.045, 0.022] } position={ [0, -0.035, 0.085] } tone={ toneOf('abs') } />

        {/* 가슴 (위 몸통): 흉곽 · 대흉근 · 위 복근 · 톱니근 · 광배근 · 승모근 · 목 */}
        <group ref={ bind('chest') } position={ [0, CHEST_OFFSET, 0] }>
          <BodyPart scale={ [0.168, 0.175, 0.112] } position={ [0, 0.11, 0] } />
          <BodyPart scale={ [0.2, 0.04, 0.065] } position={ [0, 0.232, 0.025] } />
          { SIDES.map(({ key, s }) => (
            <group key={ key }>
              <BodyPart scale={ [0.094, 0.064, 0.042] } position={ [s * 0.07, 0.158, 0.084] } rotation={ [0, s * 0.12, s * 0.22] } tone={ toneOf('chest') } />
              { UPPER_AB_ROWS.map(({ y, z }) => (
                <BodyPart key={ y } scale={ AB_SCALE } position={ [s * 0.037, y, z] } tone={ toneOf('abs') } />
              )) }
              { SERRATUS_Y.map((y) => (
                <BodyPart key={ y } scale={ [0.022, 0.013, 0.022] } position={ [s * 0.138, y, 0.05] } rotation={ [0, 0, s * -0.4] } />
              )) }
              <BodyPart scale={ [0.08, 0.17, 0.048] } position={ [s * 0.12, 0.07, -0.06] } rotation={ [0, 0, s * 0.28] } tone={ toneOf('lats') } />
              <BodyPart scale={ [0.022, 0.07, 0.018] } position={ [s * 0.03, 0.315, 0.036] } rotation={ [-0.35, 0, s * -0.3] } />
            </group>
          )) }
          <BodyPart scale={ [0.1, 0.08, 0.045] } position={ [0, 0.16, -0.085] } />
          <BodyPart scale={ [0.065, 0.1, 0.03] } position={ [0, 0.16, -0.105] } tone={ toneOf('traps') } />
          <BodyPart scale={ [0.13, 0.05, 0.07] } position={ [0, 0.255, -0.03] } tone={ toneOf('traps') } />
          <BodyPart shape="cylinder" args={ [0.047, 0.056, 0.13, 28, 4] } position={ [0, 0.31, 0] } />

          {/* 머리: 민머리 두상 · 턱 · 광대 · 눈썹뼈 · 코 · 귀 */}
          <group ref={ bind('head') } position={ [0, 0.36, 0] }>
            <BodyPart scale={ [0.086, 0.1, 0.098] } position={ [0, 0.13, -0.008] } />
            <BodyPart scale={ [0.07, 0.074, 0.078] } position={ [0, 0.068, 0.022] } />
            <BodyPart scale={ [0.03, 0.024, 0.028] } position={ [0, 0.022, 0.072] } />
            <BodyPart scale={ [0.06, 0.016, 0.026] } position={ [0, 0.128, 0.082] } />
            <BodyPart scale={ [0.013, 0.026, 0.018] } position={ [0, 0.098, 0.098] } rotation={ [-0.25, 0, 0] } />
            { SIDES.map(({ key, s }) => (
              <group key={ key }>
                <BodyPart scale={ [0.024, 0.017, 0.02] } position={ [s * 0.045, 0.1, 0.074] } />
                <BodyPart scale={ [0.011, 0.027, 0.019] } position={ [s * 0.087, 0.1, -0.008] } />
              </group>
            )) }
          </group>

          {/* 팔: 삼각근 · 이두 · 삼두 · 팔뚝 */}
          { SIDES.map(({ key, s }) => (
            <group key={ key } ref={ bind(`${key}Shoulder`) } position={ [s * 0.205, 0.24, 0] }>
              <BodyPart scale={ [0.07, 0.098, 0.075] } position={ [s * 0.02, -0.045, 0] } tone={ toneOf('shoulders') } />
              <BodyPart shape="cylinder" args={ [0.044, 0.038, 0.27, 28, 6] } position={ [0, -0.15, 0] } />
              <BodyPart scale={ [0.042, 0.088, 0.046] } position={ [0, -0.155, 0.024] } tone={ toneOf('biceps') } />
              <BodyPart scale={ [0.047, 0.1, 0.046] } position={ [0, -0.13, -0.024] } tone={ toneOf('triceps') } />
              <BodyPart scale={ [0.028, 0.06, 0.03] } position={ [s * 0.032, -0.2, 0.004] } />
              <group ref={ bind(`${key}Elbow`) } position={ [0, -0.29, 0] }>
                <BodyPart args={ [0.039, 24, 16] } />
                <BodyPart scale={ [0.046, 0.09, 0.043] } position={ [s * 0.008, -0.07, 0.006] } />
                <BodyPart shape="cylinder" args={ [0.037, 0.025, 0.24, 24, 6] } position={ [0, -0.13, 0] } />
                <group ref={ bind(`${key}Wrist`) } position={ [0, -0.27, 0] }>
                  <MannequinHand side={ s } handPose={ handPose } />
                  {/* 쥐는 지점: 손바닥 바로 앞 (바가 손바닥을 뚫지 않고 말린 손가락 안에 놓이게) */}
                  <group ref={ bind(`${key}Grip`) } position={ [0, -0.055, 0.022] } />
                </group>
              </group>
            </group>
          )) }
        </group>
      </group>

      {/* 다리: 대퇴사두(물방울 안쪽 근육 포함) · 햄스트링 · 내전근 · 무릎 · 종아리 · 발 */}
      { SIDES.map(({ key, s }) => (
        <group key={ key } ref={ bind(`${key}Hip`) } position={ [s * 0.09, -0.05, 0] }>
          <BodyPart shape="cylinder" args={ [0.078, 0.052, 0.42, 28, 8] } position={ [0, -0.22, 0] } />
          <BodyPart scale={ [0.046, 0.175, 0.042] } position={ [0, -0.2, 0.044] } tone={ toneOf('quads') } />
          <BodyPart scale={ [0.05, 0.165, 0.046] } position={ [s * 0.044, -0.21, 0.014] } tone={ toneOf('quads') } />
          <BodyPart scale={ [0.043, 0.068, 0.042] } position={ [-s * 0.038, -0.34, 0.03] } tone={ toneOf('quads') } />
          <BodyPart scale={ [0.06, 0.165, 0.05] } position={ [0, -0.22, -0.038] } tone={ toneOf('hamstrings') } />
          <BodyPart scale={ [0.045, 0.125, 0.045] } position={ [-s * 0.045, -0.12, 0] } />
          <group ref={ bind(`${key}Knee`) } position={ [0, -0.44, 0] }>
            <BodyPart args={ [0.048, 24, 16] } />
            <BodyPart scale={ [0.028, 0.034, 0.02] } position={ [0, 0.012, 0.044] } />
            <BodyPart shape="cylinder" args={ [0.047, 0.029, 0.41, 24, 6] } position={ [0, -0.215, 0] } />
            <BodyPart scale={ [0.036, 0.1, 0.04] } position={ [s * 0.02, -0.11, -0.034] } tone={ toneOf('calves') } />
            <BodyPart scale={ [0.034, 0.09, 0.038] } position={ [-s * 0.022, -0.12, -0.03] } tone={ toneOf('calves') } />
            <BodyPart scale={ [0.02, 0.12, 0.018] } position={ [s * 0.016, -0.15, 0.034] } />
            <group ref={ bind(`${key}Ankle`) } position={ [0, -0.43, 0] }>
              <BodyPart scale={ [0.034, 0.034, 0.042] } position={ [0, -0.036, -0.008] } />
              <BodyPart scale={ [0.042, 0.028, 0.088] } position={ [0, -0.046, 0.06] } />
              { TOES.map((toe) => (
                <BodyPart key={ toe.x } args={ [toe.r, 12, 8] } position={ [s * toe.x, -0.058, 0.142] } scale={ [1, 0.8, 1.25] } />
              )) }
            </group>
          </group>
        </group>
      )) }
    </group>
  );
}

export default MannequinBody;
