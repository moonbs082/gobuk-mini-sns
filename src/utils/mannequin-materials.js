import * as THREE from 'three';

/**
 * 3D 자세 보기에서 함께 쓰는 재질 (한 번만 만들어 재사용)
 * - 몸: 해부학 조각상(디지털 조소) 같은 매끈한 회색 점토 질감 - 살짝 윤이 나 근육 굴곡에 하이라이트가 생긴다
 * - 근육 강조: 주동근(빨강) / 보조근(연한 빨강)
 * - 기구: 프레임 · 패드 · 금속 · 원판 · 매트
 */

/** 점토 질감 공통 설정 (금속감 없이 은은한 광택) */
const CLAY = { roughness: 0.48, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.55, sheen: 0.3, sheenRoughness: 0.6 };

/** 몸 표면 색 (tone 이름 → 색): 기본 회색 / 주동근 빨강 / 보조근 연한 빨강 */
export const BODY_TONE_COLORS = {
  base: '#b9b9b9',
  primary: '#d9443f',
  secondary: '#e7928d',
};

/** 몸 표면 재질 (tone 이름 → 재질) - 손 조각에 사용 */
export const BODY_SURFACE_MATERIALS = {
  base: new THREE.MeshPhysicalMaterial({ color: BODY_TONE_COLORS.base, sheenColor: '#ffffff', ...CLAY }),
  primary: new THREE.MeshPhysicalMaterial({ color: BODY_TONE_COLORS.primary, sheenColor: '#ffd1cf', ...CLAY }),
  secondary: new THREE.MeshPhysicalMaterial({ color: BODY_TONE_COLORS.secondary, sheenColor: '#ffe3e1', ...CLAY }),
};

/** 베이스메시 몸 재질 - 정점마다 색(근육 강조)을 칠하므로 재질 색은 흰색 */
export const BODY_SKIN_MATERIAL = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, sheenColor: '#ffffff', ...CLAY });

/** 기구 재질 (tone 이름 → 재질) */
export const EQUIPMENT_MATERIALS = {
  frame: new THREE.MeshStandardMaterial({ color: '#4a4d52', roughness: 0.5, metalness: 0.55 }),
  pad: new THREE.MeshStandardMaterial({ color: '#3a3a3a', roughness: 0.8 }),
  metal: new THREE.MeshStandardMaterial({ color: '#b9bec4', roughness: 0.3, metalness: 0.85 }),
  plate: new THREE.MeshStandardMaterial({ color: '#262626', roughness: 0.55, metalness: 0.2 }),
  mat: new THREE.MeshStandardMaterial({ color: '#8f8f8f', roughness: 0.95 }),
  cable: new THREE.MeshStandardMaterial({ color: '#1b1b1b', roughness: 0.6 }),
};
