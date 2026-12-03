import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { BASEMESH_URL, MUSCLE_NAMES, prepareBasemesh } from '../../utils/basemesh-rig.js';
import { BODY_SKIN_MATERIAL, BODY_TONE_COLORS } from '../../utils/mannequin-materials.js';

/** 근육 강조 색 (three.js 가 쓰는 선형 색 값) */
const TONE_COLORS = {
  base: new THREE.Color(BODY_TONE_COLORS.base),
  primary: new THREE.Color(BODY_TONE_COLORS.primary),
  secondary: new THREE.Color(BODY_TONE_COLORS.secondary),
};

/**
 * 조각 하나의 화면용 도형 (위치 · 가중치는 함께 쓰고, 근육 색만 따로 가진다)
 * @param {THREE.BufferGeometry} part - prepareBasemesh() 의 조각
 * @returns {THREE.BufferGeometry}
 */
function createInstanceGeometry(part) {
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(part.getIndex());
  ['position', 'normal', 'skinIndex', 'skinWeight'].forEach((name) => geometry.setAttribute(name, part.getAttribute(name)));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(part.getAttribute('position').count * 3, 3));
  geometry.userData.muscleIds = part.userData.muscleIds;
  return geometry;
}

/**
 * 근육 강조 색칠 (주동근 빨강 · 보조근 연한 빨강 · 나머지 회색)
 * @param {THREE.BufferGeometry} geometry - createInstanceGeometry() 결과
 * @param {string[]} primary - 주동근 이름
 * @param {string[]} secondary - 보조근 이름
 */
function paintMuscles(geometry, primary, secondary) {
  const toneById = MUSCLE_NAMES.map((name) => {
    if (primary.includes(name)) return TONE_COLORS.primary;
    if (secondary.includes(name)) return TONE_COLORS.secondary;
    return TONE_COLORS.base;
  });
  const color = geometry.getAttribute('color');
  const { muscleIds } = geometry.userData;
  for (let i = 0; i < muscleIds.length; i += 1) {
    const tone = muscleIds[i] === 0 ? TONE_COLORS.base : toneById[muscleIds[i] - 1];
    color.setXYZ(i, tone.r, tone.g, tone.b);
  }
  color.needsUpdate = true;
}

/**
 * BasemeshBody 컴포넌트 (R3F Canvas 내부 전용)
 * 사람 베이스메시(GLB)를 마네킹 관절에 연결해 그린다. 관절이 움직이면 몸 표면이 함께 움직인다.
 * PostureRig 의 그룹 바로 아래(마네킹 root 와 같은 높이)에 둬야 한다.
 *
 * Props:
 * @param {object} jointRefs - 관절 group 이 담긴 ref 객체 (MannequinBody 가 채움) [Required]
 * @param {string[]} primary - 주동근 이름 [Optional, 기본값: []]
 * @param {string[]} secondary - 보조근 이름 [Optional, 기본값: []]
 *
 * Example usage:
 * <BasemeshBody jointRefs={ jointRefs } primary={ ['quads'] } secondary={ ['glutes'] } />
 */
function BasemeshBody({ jointRefs, primary = [], secondary = [] }) {
  const gltf = useLoader(GLTFLoader, BASEMESH_URL);
  const prepared = useMemo(() => prepareBasemesh(gltf.scene), [gltf]);
  const geometries = useMemo(() => prepared.parts.map(createInstanceGeometry), [prepared]);
  const meshRefs = useRef([]);
  const primaryKey = primary.join(',');
  const secondaryKey = secondary.join(',');

  /** 마네킹 관절을 뼈대로 연결 (관절의 현재 행렬 × 관절 역행렬 = 정점 이동) */
  useLayoutEffect(() => {
    const bones = prepared.boneNames.map((name) => jointRefs.current[name]);
    if (bones.some((bone) => !bone)) return undefined;
    const skeleton = new THREE.Skeleton(bones, prepared.boneInverses.map((matrix) => matrix.clone()));
    meshRefs.current.forEach((mesh) => mesh?.bind(skeleton, new THREE.Matrix4()));
    return () => skeleton.dispose();
  }, [prepared, jointRefs, geometries]);

  /** 운동이 바뀌면 근육 색을 다시 칠한다 */
  useEffect(() => {
    const primaryList = primaryKey ? primaryKey.split(',') : [];
    const secondaryList = secondaryKey ? secondaryKey.split(',') : [];
    geometries.forEach((geometry) => paintMuscles(geometry, primaryList, secondaryList));
  }, [geometries, primaryKey, secondaryKey]);

  /** 화면에서 사라질 때 이 화면 전용 도형 정리 */
  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries]);

  return geometries.map((geometry, index) => (
    <skinnedMesh
      key={ geometry.uuid }
      ref={ (node) => { meshRefs.current[index] = node; } }
      geometry={ geometry }
      material={ BODY_SKIN_MATERIAL }
      castShadow
      frustumCulled={ false }
    />
  ));
}

export default BasemeshBody;
