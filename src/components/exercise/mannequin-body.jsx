import BasemeshBody from './basemesh-body.jsx';
import MannequinHand from './mannequin-hand.jsx';
import { CHEST_OFFSET } from '../../utils/limb-ik.js';

/** 좌우 팔 · 다리 (s: 왼쪽 1 / 오른쪽 -1) */
const SIDES = [
  { key: 'l', s: 1 },
  { key: 'r', s: -1 },
];

/**
 * MannequinBody 컴포넌트 (R3F Canvas 내부 전용)
 * 사람 베이스메시(public/models/basemesh.glb)로 만든 3D 사람 마네킹 (키 약 1.8, 골반 중심이 원점).
 * 관절마다 group 을 두고 jointRefs 에 등록해, 바깥(PostureRig)에서 각도를 움직이면
 * 베이스메시 몸 표면이 관절을 따라 함께 움직인다 (BasemeshBody).
 * - 몸통은 허리(spine) · 가슴(chest) 두 마디로 나뉘어 등이 부드럽게 휜다.
 * - 손은 기구를 쥐거나 바닥을 짚는 모양이 필요해 손목(wrist) 관절 아래 손바닥 · 손가락으로 따로 그린다.
 * 등록되는 관절: root, spine, chest, head, l/rShoulder, l/rElbow, l/rWrist, l/rGrip, l/rHip, l/rKnee, l/rAnkle
 * 관절 위치는 utils/basemesh-rig.js 의 RIG_REST, utils/limb-ik.js 의 뼈 길이와 같아야 한다.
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
  const { primary, secondary } = muscles;

  /** 이름으로 관절 group 등록 */
  const bind = (name) => (node) => {
    if (node) jointRefs.current[name] = node;
  };

  return (
    <>
      {/* 관절 뼈대 (몸 표면은 BasemeshBody 가 그린다) */}
      <group ref={ bind('root') }>
        <group ref={ bind('spine') } position={ [0, 0.05, 0] }>
          <group ref={ bind('chest') } position={ [0, CHEST_OFFSET, 0] }>
            <group ref={ bind('head') } position={ [0, 0.36, 0] } />

            { SIDES.map(({ key, s }) => (
              <group key={ key } ref={ bind(`${key}Shoulder`) } position={ [s * 0.205, 0.24, 0] }>
                <group ref={ bind(`${key}Elbow`) } position={ [0, -0.29, 0] }>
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

        { SIDES.map(({ key, s }) => (
          <group key={ key } ref={ bind(`${key}Hip`) } position={ [s * 0.09, -0.05, 0] }>
            <group ref={ bind(`${key}Knee`) } position={ [0, -0.44, 0] }>
              <group ref={ bind(`${key}Ankle`) } position={ [0, -0.43, 0] } />
            </group>
          </group>
        )) }
      </group>

      <BasemeshBody jointRefs={ jointRefs } primary={ primary } secondary={ secondary } />
    </>
  );
}

export default MannequinBody;
