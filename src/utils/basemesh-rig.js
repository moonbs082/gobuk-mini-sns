import * as THREE from 'three';

/**
 * 사람 베이스메시(public/models/basemesh.glb)를 3D 마네킹 관절에 연결하는 계산 모음
 *
 * 베이스메시는 뼈대(리깅) 없이 A자 자세로 서 있는 정지 모델이다.
 * - 메시 좌표: 키 약 3.8, y 위쪽, +z 정면, 왼쪽 = +x (GLB 의 회전을 적용한 값)
 * - 마네킹 좌표: 키 약 1.8, 골반 중심(root) = 원점 (mannequin-body.jsx)
 * 각 관절마다 '메시 → 마네킹 쉬는 자세' 변환을 만들고(팔 · 다리는 A자 → 차렷으로 회전 + 뼈 길이 맞춤),
 * 정점마다 가까운 관절의 영향 비율(스킨 가중치)을 자동으로 계산한다.
 * 그 결과를 SkinnedMesh 로 그리면 마네킹 관절이 움직일 때 베이스메시가 함께 움직인다.
 */

/** 베이스메시 파일 주소 */
export const BASEMESH_URL = `${import.meta.env.BASE_URL}models/basemesh.glb`;

/** 메시 → 마네킹 크기 배율 (몸통 · 머리는 이 배율 그대로 줄인다) */
const MESH_SCALE = 0.482;
/** 마네킹 root(골반 중심)에 해당하는 메시 위치 */
const MESH_ROOT = new THREE.Vector3(0, 0.024, 0);

/**
 * 마네킹 쉬는 자세(모든 관절 회전 0)의 관절 위치 (왼쪽 기준, root 기준)
 * mannequin-body.jsx 의 관절 위치와 같아야 한다.
 */
const RIG_REST = {
  spine: [0, 0.05, 0],
  chest: [0, 0.25, 0],
  head: [0, 0.61, 0],
  shoulder: [0.205, 0.49, 0],
  elbow: [0.205, 0.2, 0],
  wrist: [0.205, -0.07, 0],
  hip: [0.09, -0.05, 0],
  knee: [0.09, -0.49, 0],
  ankle: [0.09, -0.92, 0],
};

/** 베이스메시에서 잰 관절 · 끝점 위치 (왼쪽 기준, 메시 좌표) */
const MESH_LANDMARKS = {
  elbow: [0.75, 0.7, -0.12],
  wrist: [1.09, 0.41, -0.06],
  knee: [0.277, -0.86, -0.02],
  ankle: [0.36, -1.88, -0.12],
  toe: [0.37, -2.0, 0.25],
  pelvisBottom: [0, -0.25, 0],
  chestTop: [0, 1.15, 0],
  headTop: [0, 1.7, 0],
};

/**
 * 몸통이 영향을 주는 범위 (메시 좌표)
 * - 가랑이(약 y -0.45) 아래로 갈수록, 몸 바깥쪽(|x| 0.6 근처)으로 갈수록 몸통 영향이 0 으로 줄어든다.
 * - 경계를 뚝 자르면 그 선에서 몸 표면이 어긋나므로 구간을 두고 부드럽게 줄인다.
 */
const TORSO_FADE_Y = [-0.5, -0.28];
const TORSO_FADE_X = [0.48, 0.66];
/** 손 정점을 잘라낼 때 사용: 손목을 지난 정도(팔뚝 길이 비율) · 최소 |x| */
const HAND_CUT_RATIO = 1.02;
const HAND_MIN_X = 0.9;
/** 가중치 계산: 관절 사이 부드럽게 섞이는 정도 */
const WEIGHT_SOFTNESS = 0.03;
const WEIGHT_POWER = 3;

/** 근육 이름 (색칠용 번호 = 순서 + 1, 0 = 근육 강조 없음) */
export const MUSCLE_NAMES = [
  'chest', 'shoulders', 'biceps', 'triceps', 'lats', 'traps',
  'abs', 'lowerBack', 'glutes', 'quads', 'hamstrings', 'calves',
];

/**
 * 메시 위의 몸통 관절 위치 (몸통 · 머리는 배율만 다르므로 마네킹 위치에서 거꾸로 계산)
 * @param {number[]} rigPosition - 마네킹 쉬는 자세 위치
 * @returns {THREE.Vector3}
 */
function meshOfRig(rigPosition) {
  return new THREE.Vector3(...rigPosition).divideScalar(MESH_SCALE).add(MESH_ROOT);
}

/**
 * 왼쪽 기준 좌표를 side 쪽으로 (side: 왼쪽 1 / 오른쪽 -1)
 * @param {number[]|THREE.Vector3} value - 왼쪽 기준 좌표
 * @param {number} side - 1 | -1
 * @returns {THREE.Vector3}
 */
function mirror(value, side) {
  const vector = Array.isArray(value) ? new THREE.Vector3(...value) : value.clone();
  vector.x *= side;
  return vector;
}

/**
 * 팔 · 다리 마디의 '메시 → 마네킹' 변환 (회전 + 길이 방향 늘이기)
 * - 메시 뼈 방향을 마네킹 뼈 방향(쉬는 자세: 아래)으로 돌리고,
 *   뼈 방향으로는 마네킹 뼈 길이에 맞게, 둘레는 너무 가늘어지지 않게 중간 배율로 맞춘다.
 * @param {THREE.Vector3} meshFrom - 메시 관절 위치
 * @param {THREE.Vector3} meshTo - 메시 다음 관절 위치
 * @param {number[]} rigFrom - 마네킹 관절 위치
 * @param {number[]} rigTo - 마네킹 다음 관절 위치
 * @returns {THREE.Matrix4} 메시 관절 기준 벡터 → 마네킹 관절 기준 벡터
 */
function limbTransform(meshFrom, meshTo, rigFrom, rigTo) {
  const meshBone = new THREE.Vector3().subVectors(meshTo, meshFrom);
  const rigBone = new THREE.Vector3(...rigTo).sub(new THREE.Vector3(...rigFrom));
  const along = rigBone.length() / meshBone.length();
  const around = (MESH_SCALE + along) / 2;
  const u = meshBone.clone().normalize();

  /** 뼈 방향 u 로는 along 배, 나머지 방향으로는 around 배: around·I + (along - around)·u·uᵀ */
  const k = along - around;
  const stretch = new THREE.Matrix4().set(
    around + k * u.x * u.x, k * u.x * u.y, k * u.x * u.z, 0,
    k * u.y * u.x, around + k * u.y * u.y, k * u.y * u.z, 0,
    k * u.z * u.x, k * u.z * u.y, around + k * u.z * u.z, 0,
    0, 0, 0, 1,
  );
  const rotation = new THREE.Matrix4().makeRotationFromQuaternion(
    new THREE.Quaternion().setFromUnitVectors(u, rigBone.clone().normalize()),
  );
  return rotation.multiply(stretch);
}

/**
 * 관절(뼈) 목록 만들기
 * - name: mannequin-body.jsx 의 관절 이름 / joint: 메시 관절 위치 / segment: 가중치 계산용 선분과 굵기
 * - transform: 메시 관절 기준 벡터 → 마네킹 관절 기준 벡터 / rest: 마네킹 쉬는 자세 관절 위치
 * @returns {object[]}
 */
function buildBones() {
  const uniform = new THREE.Matrix4().makeScale(MESH_SCALE, MESH_SCALE, MESH_SCALE);
  const torso = (name, rest, segmentEnd, radius) => ({
    name,
    side: 0,
    limb: 'torso',
    joint: meshOfRig(rest),
    segmentStart: meshOfRig(rest),
    segmentEnd,
    radius,
    transform: uniform,
    rest: new THREE.Vector3(...rest),
  });

  const bones = [
    { ...torso('root', [0, 0, 0], meshOfRig(RIG_REST.spine), 0.24), segmentStart: new THREE.Vector3(...MESH_LANDMARKS.pelvisBottom) },
    torso('spine', RIG_REST.spine, meshOfRig(RIG_REST.chest), 0.27),
    torso('chest', RIG_REST.chest, new THREE.Vector3(...MESH_LANDMARKS.chestTop), 0.28),
    torso('head', RIG_REST.head, new THREE.Vector3(...MESH_LANDMARKS.headTop), 0.17),
  ];

  [['l', 1], ['r', -1]].forEach(([key, side]) => {
    const rig = (name) => mirror(RIG_REST[name], side).toArray();
    const shoulder = meshOfRig(rig('shoulder'));
    const hip = meshOfRig(rig('hip'));
    const elbow = mirror(MESH_LANDMARKS.elbow, side);
    const wrist = mirror(MESH_LANDMARKS.wrist, side);
    const knee = mirror(MESH_LANDMARKS.knee, side);
    const ankle = mirror(MESH_LANDMARKS.ankle, side);
    const toe = mirror(MESH_LANDMARKS.toe, side);
    const shinTransform = limbTransform(knee, ankle, rig('knee'), rig('ankle'));
    /** 발은 정강이와 같은 방향으로 돌리되 크기는 몸통과 같은 배율 */
    const footTransform = new THREE.Matrix4().extractRotation(shinTransform).multiply(uniform);

    const limb = (name, limbName, joint, segmentEnd, radius, transform, rest) => ({
      name: `${key}${name}`, side, limb: limbName, joint, segmentStart: joint, segmentEnd, radius, transform, rest: new THREE.Vector3(...rest),
    });
    bones.push(
      limb('Shoulder', 'arm', shoulder, elbow, 0.09, limbTransform(shoulder, elbow, rig('shoulder'), rig('elbow')), rig('shoulder')),
      limb('Elbow', 'arm', elbow, wrist, 0.07, limbTransform(elbow, wrist, rig('elbow'), rig('wrist')), rig('elbow')),
      limb('Hip', 'leg', hip, knee, 0.15, limbTransform(hip, knee, rig('hip'), rig('knee')), rig('hip')),
      limb('Knee', 'leg', knee, ankle, 0.1, shinTransform, rig('knee')),
      limb('Ankle', 'leg', ankle, toe, 0.07, footTransform, rig('ankle')),
    );
  });
  return bones;
}

/**
 * 점에서 선분까지 거리
 * @param {THREE.Vector3} point - 점
 * @param {THREE.Vector3} start - 선분 시작
 * @param {THREE.Vector3} end - 선분 끝
 * @param {THREE.Vector3} temp - 계산용 임시 벡터
 * @param {THREE.Vector3} temp2 - 계산용 임시 벡터
 * @returns {number}
 */
function distanceToSegment(point, start, end, temp, temp2) {
  temp.subVectors(end, start);
  const lengthSq = temp.lengthSq();
  const t = lengthSq > 0 ? Math.min(Math.max(temp.dot(temp2.subVectors(point, start)) / lengthSq, 0), 1) : 0;
  return temp.multiplyScalar(t).add(start).distanceTo(point);
}

/**
 * 0 → 1 로 부드럽게 바뀌는 값
 * @param {number[]} range - [시작, 끝]
 * @param {number} value - 값
 * @returns {number}
 */
function smoothstep([from, to], value) {
  const t = Math.min(Math.max((value - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
}

/**
 * 관절이 정점에 주는 영향 배율 (0 = 영향 없음)
 * - 반대쪽 팔다리에는 붙지 않고, 가운데 정점(가랑이 등)은 양쪽 다리에 모두 붙을 수 있다.
 * - 몸통은 가랑이 아래 · 몸 바깥쪽 팔로 갈수록 영향이 줄어든다.
 * @param {object} bone - 관절
 * @param {THREE.Vector3} point - 정점 (메시 좌표)
 * @returns {number}
 */
function influenceFactor(bone, point) {
  let side = 0;
  if (point.x > 0.03) side = 1;
  else if (point.x < -0.03) side = -1;
  if (bone.side !== 0 && side !== 0 && bone.side !== side) return 0;
  if (bone.side !== 0 && side === 0 && bone.limb !== 'leg') return 0;
  if (bone.limb !== 'torso') return 1;
  return smoothstep(TORSO_FADE_Y, point.y) * (1 - smoothstep(TORSO_FADE_X, Math.abs(point.x)));
}

/**
 * 마네킹 쉬는 자세 좌표에서 근육 번호 고르기 (가장 많이 따라가는 관절 + 위치로 판단)
 * @param {string} boneName - 관절 이름
 * @param {THREE.Vector3} p - 마네킹 쉬는 자세 좌표
 * @returns {number} 근육 번호 (0 = 없음)
 */
function classifyMuscle(boneName, p) {
  const x = Math.abs(p.x);
  const muscle = (name) => MUSCLE_NAMES.indexOf(name) + 1;
  const base = boneName.replace(/^[lr]/, '');
  switch (base) {
    case 'root':
      return p.z < -0.03 ? muscle('glutes') : 0;
    case 'spine':
      if (p.z > 0.04 && x < 0.1) return muscle('abs');
      if (p.z < -0.03 && x < 0.09) return muscle('lowerBack');
      return 0;
    case 'chest':
      if (p.y > 0.47 && x < 0.17 && p.z < 0.02) return muscle('traps');
      if (p.z > 0.03) {
        if (p.y > 0.33 && x > 0.02) return muscle('chest');
        if (x < 0.1) return muscle('abs');
        return 0;
      }
      if (p.z < -0.02) {
        if (p.y > 0.36 && x < 0.13) return muscle('traps');
        if (x > 0.06) return muscle('lats');
      }
      return 0;
    case 'Shoulder':
      if (p.y > 0.37) return muscle('shoulders');
      return p.z >= 0 ? muscle('biceps') : muscle('triceps');
    case 'Hip':
      if (p.z < 0 && p.y > -0.17) return muscle('glutes');
      return p.z >= 0 ? muscle('quads') : muscle('hamstrings');
    case 'Knee':
      return p.z < -0.01 && p.y > -0.86 ? muscle('calves') : 0;
    default:
      return 0;
  }
}

/**
 * 메시 조각 하나에 스킨 가중치 · 근육 번호를 계산하고, 손 부분 삼각형을 잘라낸다
 * (손은 주먹 쥐기 · 손 펴기 모양이 필요해 mannequin-hand.jsx 의 손을 그대로 쓴다)
 * @param {THREE.BufferGeometry} geometry - 메시 좌표로 옮긴 조각
 * @param {object[]} bones - buildBones() 결과
 * @returns {THREE.BufferGeometry}
 */
function skinGeometry(geometry, bones) {
  const position = geometry.getAttribute('position');
  const count = position.count;
  const skinIndex = new Uint16Array(count * 4);
  const skinWeight = new Float32Array(count * 4);
  const muscleIds = new Uint8Array(count);
  const isHand = new Uint8Array(count);
  const point = new THREE.Vector3();
  const local = new THREE.Vector3();
  const temp = new THREE.Vector3();
  const temp2 = new THREE.Vector3();
  const forearms = bones.filter((bone) => bone.name.endsWith('Elbow'));

  for (let i = 0; i < count; i += 1) {
    point.fromBufferAttribute(position, i);

    /** 가까운 관절 4개까지 (선분 거리에서 뼈 굵기를 뺀 값이 작을수록 큰 비율) */
    const candidates = [];
    bones.forEach((bone, boneIndex) => {
      const factor = influenceFactor(bone, point);
      if (factor <= 0) return;
      const distance = Math.max(distanceToSegment(point, bone.segmentStart, bone.segmentEnd, temp, temp2) - bone.radius, 0);
      candidates.push({ boneIndex, weight: factor / (distance + WEIGHT_SOFTNESS) ** WEIGHT_POWER });
    });
    candidates.sort((a, b) => b.weight - a.weight);
    const top = candidates.slice(0, 4);
    const total = top.reduce((sum, item) => sum + item.weight, 0);
    top.forEach((item, slot) => {
      skinIndex[i * 4 + slot] = item.boneIndex;
      skinWeight[i * 4 + slot] = item.weight / total;
    });

    /** 근육 번호: 가장 많이 따라가는 관절의 쉬는 자세 좌표로 판단 */
    const owner = bones[top[0].boneIndex];
    local.subVectors(point, owner.joint).applyMatrix4(owner.transform).add(owner.rest);
    muscleIds[i] = classifyMuscle(owner.name, local);

    /** 손목을 지난 정점 = 손 */
    if (Math.abs(point.x) > HAND_MIN_X) {
      const forearm = forearms.find((bone) => Math.sign(point.x) === bone.side);
      temp.subVectors(forearm.segmentEnd, forearm.joint);
      const ratio = temp.dot(local.subVectors(point, forearm.joint)) / temp.lengthSq();
      if (ratio > HAND_CUT_RATIO) isHand[i] = 1;
    }
  }

  /** 손 정점이 하나라도 들어간 삼각형은 뺀다 */
  const index = geometry.getIndex();
  const kept = [];
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i);
    const b = index.getX(i + 1);
    const c = index.getX(i + 2);
    if (!isHand[a] && !isHand[b] && !isHand[c]) kept.push(a, b, c);
  }

  const result = new THREE.BufferGeometry();
  result.setIndex(kept);
  result.setAttribute('position', position);
  result.setAttribute('normal', geometry.getAttribute('normal'));
  result.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndex, 4));
  result.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeight, 4));
  result.userData.muscleIds = muscleIds;
  return result;
}

/** 같은 GLB 는 한 번만 계산한다 (여러 3D 화면이 함께 사용) */
const preparedCache = new WeakMap();

/**
 * 불러온 GLB 장면을 마네킹에 연결할 준비
 * @param {THREE.Object3D} scene - GLTFLoader 로 불러온 장면
 * @returns {{ boneNames: string[], boneInverses: THREE.Matrix4[], parts: THREE.BufferGeometry[] }}
 */
export function prepareBasemesh(scene) {
  if (preparedCache.has(scene)) return preparedCache.get(scene);

  const bones = buildBones();
  scene.updateMatrixWorld(true);
  const parts = [];
  scene.traverse((node) => {
    if (!node.isMesh) return;
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(node.geometry.getIndex());
    geometry.setAttribute('position', node.geometry.getAttribute('position').clone());
    geometry.setAttribute('normal', node.geometry.getAttribute('normal').clone());
    geometry.applyMatrix4(node.matrixWorld);
    parts.push(skinGeometry(geometry, bones));
  });

  /**
   * 관절 역행렬: 메시 정점 → (메시 관절 기준) → 마네킹 관절 기준
   * 렌더링 때 관절의 현재 행렬을 곱하면 마네킹 자세를 따라간 위치가 된다.
   */
  const boneInverses = bones.map((bone) => new THREE.Matrix4()
    .copy(bone.transform)
    .multiply(new THREE.Matrix4().makeTranslation(-bone.joint.x, -bone.joint.y, -bone.joint.z)));

  const prepared = { boneNames: bones.map((bone) => bone.name), boneInverses, parts };
  preparedCache.set(scene, prepared);
  return prepared;
}
