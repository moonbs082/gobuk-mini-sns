import { useMemo } from 'react';
import * as THREE from 'three';
import { BODY_SURFACE_MATERIALS } from '../../utils/mannequin-materials.js';

/**
 * BodyPart 컴포넌트 (R3F Canvas 내부 전용)
 * 마네킹 몸의 한 조각(근육 덩어리)을 매끈한 조소 점토 질감으로 그린다.
 * 여러 조각을 겹쳐 근육 윤곽을 만든다.
 *
 * Props:
 * @param {string} shape - 'sphere' | 'cylinder' [Optional, 기본값: 'sphere']
 * @param {number[]} args - 도형 생성 인자 (sphere: [반지름, 가로분할, 세로분할] / cylinder: [위반지름, 아래반지름, 높이, 둘레분할, 높이분할]) [Optional, 기본값: [1, 32, 24]]
 * @param {number[]} position - 위치 [x, y, z] [Optional]
 * @param {number[]} rotation - 회전 [x, y, z] (라디안) [Optional]
 * @param {number[]} scale - 크기 배율 [x, y, z] [Optional]
 * @param {string} tone - 표면 색 'base' | 'primary'(주동근) | 'secondary'(보조근) [Optional, 기본값: 'base']
 *
 * Example usage:
 * <BodyPart shape="sphere" scale={ [0.1, 0.12, 0.1] } position={ [0, 0.1, 0] } rotation={ [0, 0, 0.2] } tone="primary" />
 */
function BodyPart({ shape = 'sphere', args = [1, 32, 24], position, rotation, scale, tone = 'base' }) {
  /** 배열은 렌더마다 새로 만들어지므로 문자열 키로 비교해 도형을 한 번만 만든다 */
  const argsKey = args.join(',');
  const geometry = useMemo(() => {
    const values = argsKey.split(',').map(Number);
    return shape === 'cylinder' ? new THREE.CylinderGeometry(...values) : new THREE.SphereGeometry(...values);
  }, [shape, argsKey]);

  return (
    <group position={ position } rotation={ rotation } scale={ scale }>
      {/* 몸 조각끼리 겹쳐 있어 서로 그림자를 받으면 얼룩이 생기므로 그림자는 바닥에만 드리운다 */}
      <mesh geometry={ geometry } material={ BODY_SURFACE_MATERIALS[tone] } castShadow />
    </group>
  );
}

export default BodyPart;
