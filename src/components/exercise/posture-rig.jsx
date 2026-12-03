import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import EquipmentPiece from './equipment-piece.jsx';
import MannequinBody from './mannequin-body.jsx';
import {
  applyArmIk,
  applyLegIk,
  CHEST_OFFSET,
  orientJoint,
  PALM_OFFSET,
  WRIST_LENGTH,
} from '../../utils/limb-ik.js';
import { EQUIPMENT_MATERIALS } from '../../utils/mannequin-materials.js';

/**
 * 자세 데이터에서 각도를 읽어 움직이는 관절과 움직임 지연 시간(초)
 * - 사람은 모든 관절을 동시에 움직이지 않는다: 몸 중심(골반 · 허리)이 먼저 움직이고
 *   가슴 → 머리, 어깨 → 팔꿈치 → 손목, 고관절 → 무릎 → 발목 순으로 조금씩 늦게 따라온다.
 */
const JOINT_DELAYS = {
  head: 0.22,
  lShoulder: 0.05,
  rShoulder: 0.05,
  lElbow: 0.12,
  rElbow: 0.12,
  lWrist: 0.18,
  rWrist: 0.18,
  lHip: 0,
  rHip: 0,
  lKnee: 0.04,
  rKnee: 0.04,
  lAnkle: 0.08,
  rAnkle: 0.08,
};
/** 허리(spine) 각도는 허리 · 가슴 두 마디에 나눠 준다 (등이 한 점에서 꺾이지 않고 둥글게 휘도록) */
const LUMBAR_SHARE = 0.5;
/** 가슴 마디는 허리보다 살짝 늦게 따라온다 */
const CHEST_DELAY = 0.12;
/**
 * 쉬는 자세의 자연스러운 굽힘 (완전히 편 관절은 기계처럼 보인다)
 * - 팔꿈치 · 손목을 아주 살짝 굽혀 둔다.
 */
const REST_OFFSETS = {
  lElbow: [-0.1, 0, 0],
  rElbow: [-0.1, 0, 0],
  lWrist: [-0.12, 0, 0],
  rWrist: [-0.12, 0, 0],
};
/** 오버핸드 그립으로 쥐는 바 종류 */
const OVERHAND_HELD = ['barbell', 'lat-bar'];
/** 힘을 뺀 손의 손목 비틀기 (손바닥이 몸 쪽을 보게) */
const RELAXED_WRIST_TWIST = 1.2;
/** 숨쉬기: 가슴이 아주 조금 오르내린다 (주기 초 · 크기 라디안) */
const BREATH_SECONDS = 4.2;
const BREATH_ANGLE = 0.022;
const ZERO = [0, 0, 0];
/** 손바닥을 짚을 때 기본 손끝 방향 (정면) */
const FORWARD = [0, 0, 1];
/** 발목 관절에서 발바닥까지의 높이 */
const FOOT_SOLE = 0.07;
/** 시작 자세 → 끝 자세 → 시작 자세 한 번에 걸리는 시간(초) */
const CYCLE_SECONDS = 3.6;
/** 원기둥(기본 y축)을 x축 방향으로 눕히는 회전 */
const ALONG_X = [0, 0, Math.PI / 2];
const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);

/** 프레임마다 재사용하는 임시 계산용 객체 */
const tempLeft = new THREE.Vector3();
const tempRight = new THREE.Vector3();
const tempMid = new THREE.Vector3();
const tempDir = new THREE.Vector3();
const tempQuat = new THREE.Quaternion();
const tempParentQuat = new THREE.Quaternion();
const tempAnkle = new THREE.Vector3();
const tempToe = new THREE.Vector3();
const tempGrip = new THREE.Vector3();
const tempPole = new THREE.Vector3();
const tempPalmDir = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0);

/**
 * 시간에 따른 동작 진행도 (0 = 시작 자세, 1 = 끝 자세). 양 끝에서 잠깐 멈춘다.
 * - 시작 · 끝에서 속도가 0 에서 천천히 붙고 천천히 줄어드는 곡선(smootherstep)이라 뚝뚝 끊기지 않는다.
 * @param {number} time - 누적 시간(초)
 * @returns {number}
 */
function getPhase(time) {
  const u = (((time % CYCLE_SECONDS) + CYCLE_SECONDS) % CYCLE_SECONDS) / CYCLE_SECONDS;
  const wave = u < 0.5 ? u * 2 : 2 - u * 2;
  const k = Math.min(Math.max((wave - 0.1) / 0.8, 0), 1);
  return k * k * k * (k * (k * 6 - 15) + 10);
}

/**
 * 관절 하나의 현재 각도 (지연 시간만큼 늦은 진행도로 보간 + 쉬는 자세 굽힘)
 * @param {object} pose - 자세 데이터
 * @param {string} name - 관절 이름
 * @param {number} time - 누적 시간(초)
 * @param {number} delay - 지연 시간(초)
 * @returns {number[]}
 */
function getJointAngles(pose, name, time, delay) {
  const [x, y, z] = lerp3(pose.start[name], pose.end[name], getPhase(time - delay));
  const [rx, ry, rz] = REST_OFFSETS[name] ?? ZERO;
  return [x + rx, y + ry, z + rz];
}

/**
 * 두 [x, y, z] 값 사이 보간
 * @param {number[]} a - 시작 값 [Optional]
 * @param {number[]} b - 끝 값 [Optional]
 * @param {number} t - 진행도 0~1
 * @returns {number[]}
 */
function lerp3(a = ZERO, b = ZERO, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/**
 * PostureRig 컴포넌트 (R3F Canvas 내부 전용)
 * 마네킹 + 기구를 배치하고, 시작 ↔ 끝 자세를 오가며 운동 동작을 재생한다.
 * 손에 쥔 바벨 · 손잡이 · 덤벨과 발판은 매 프레임 손 · 발 위치를 따라 움직인다.
 *
 * Props:
 * @param {object} pose - 운동 3D 자세 데이터 (exercise-poses.js) [Required]
 * @param {boolean} isPlaying - 동작 재생 여부 [Optional, 기본값: true]
 * @param {object} dragRef - 드래그 회전 상태 ref ({ angle, velocity, isDragging }) [Required]
 *
 * Example usage:
 * <PostureRig pose={ pose } isPlaying dragRef={ dragRef } />
 */
function PostureRig({ pose, isPlaying = true, dragRef }) {
  const groupRef = useRef(null);
  const jointRefs = useRef({});
  const heldRef = useRef(null);
  const cableRef = useRef(null);
  const plateRef = useRef(null);
  const leftBellRef = useRef(null);
  const rightBellRef = useRef(null);
  const timeRef = useRef(0);

  const { start, end, held, cableAnchor, footPlate, equipment = [] } = pose;
  const isBar = held === 'barbell' || held === 'lat-bar' || held === 'v-handle';
  /** 손 모양: 기구를 쥐면 주먹, 바닥을 짚으면 편 손, 그 밖에는 힘을 뺀 손 (자세 데이터의 handPose 가 우선) */
  let handPose = 'relaxed';
  if (held) handPose = 'grip';
  else if (pose.handPlant) handPose = 'flat';
  if (pose.handPose) handPose = pose.handPose;

  useFrame((_, delta) => {
    const group = groupRef.current;
    const joints = jointRefs.current;
    if (!group || !joints.root) return;

    /** 드래그 회전 + 놓은 뒤 관성 */
    const drag = dragRef.current;
    if (!drag.isDragging) {
      drag.angle += drag.velocity * delta;
      drag.velocity *= Math.pow(0.04, delta);
    }
    group.rotation.y = pose.viewAngle + drag.angle;

    if (isPlaying) timeRef.current += delta;
    const time = timeRef.current;
    const t = getPhase(time);

    Object.entries(JOINT_DELAYS).forEach(([name, delay]) => {
      joints[name].rotation.set(...getJointAngles(pose, name, time, delay), 'XZY');
    });
    /** 힘을 뺀 손은 손바닥이 몸 쪽을 보도록 손목을 안쪽으로 돌린다 (팔꿈치 굽는 방향은 그대로) */
    if (handPose === 'relaxed') {
      joints.lWrist.rotation.y -= RELAXED_WRIST_TWIST;
      joints.rWrist.rotation.y += RELAXED_WRIST_TWIST;
    }

    /** 허리 각도를 허리 · 가슴에 나눠 주고, 가슴은 조금 늦게 + 숨쉬기 */
    const [sx, sy, sz] = getJointAngles(pose, 'spine', time, 0);
    const [cx, cy, cz] = getJointAngles(pose, 'spine', time, CHEST_DELAY);
    const breath = Math.sin((time / BREATH_SECONDS) * Math.PI * 2) * BREATH_ANGLE;
    const chestShare = 1 - LUMBAR_SHARE;
    joints.spine.rotation.set(sx * LUMBAR_SHARE, sy * LUMBAR_SHARE, sz * LUMBAR_SHARE, 'XZY');
    joints.chest.rotation.set(cx * chestShare - breath, cy * chestShare, cz * chestShare, 'XZY');

    const [rx, ry, rz] = lerp3(start.rootRotation, end.rootRotation, t);
    joints.root.rotation.set(rx, ry, rz, 'XZY');

    /** 위치 계산 도우미: 관절의 위치를 이 그룹 기준 좌표로 */
    const toLocal = (node, out) => group.worldToLocal(node.getWorldPosition(out));

    if (pose.isGrounded) {
      /** 발바닥이 바닥(y=0)에 닿고, 두 발 가운데가 원점에 오도록 몸 위치를 맞춘다 */
      joints.root.position.set(0, 0, 0);
      group.updateMatrixWorld(true);
      const left = toLocal(joints.lAnkle, tempLeft);
      const right = toLocal(joints.rAnkle, tempRight);
      joints.root.position.set(-(left.x + right.x) / 2, FOOT_SOLE - Math.min(left.y, right.y), -(left.z + right.z) / 2);
    } else {
      const [px, py, pz] = lerp3(start.rootPosition, end.rootPosition, t);
      joints.root.position.set(px, py, pz);
    }
    group.updateMatrixWorld(true);

    /** 발 고정: 발목 위치 · 발끝 방향은 그대로 두고 골반 위치에 맞춰 다리 각도를 계산 */
    if (pose.legIk) {
      const { stance, toeOut } = pose.legIk;
      [['l', 1], ['r', -1]].forEach(([side, s]) => {
        tempAnkle.set(s * stance, FOOT_SOLE, 0);
        tempToe.set(s * Math.sin(toeOut), 0, Math.cos(toeOut));
        applyLegIk(group, { hip: joints[`${side}Hip`], knee: joints[`${side}Knee`], ankle: joints[`${side}Ankle`] }, tempAnkle, tempToe);
      });
    }

    /**
     * 손 고정(코브라 · 고양이 자세 등): 손바닥은 바닥에 평평하게 붙여 두고,
     * 몸통이 움직이면 팔꿈치 · 어깨 각도가 따라 바뀐다.
     * - position: 손바닥 가운데 위치(왼손 기준) / fingerDir: 손끝 방향 / elbowDir: 팔꿈치 방향
     */
    if (pose.handPlant) {
      const { position, elbowDir, fingerDir = FORWARD } = pose.handPlant;
      [['l', 1], ['r', -1]].forEach(([side, s]) => {
        tempPalmDir.set(s * fingerDir[0], fingerDir[1], fingerDir[2]).normalize();
        /** 손목은 손바닥 가운데에서 손끝 반대쪽으로 PALM_OFFSET 만큼 */
        tempGrip.set(s * position[0], position[1], position[2]).addScaledVector(tempPalmDir, -PALM_OFFSET);
        tempPole.set(s * elbowDir[0], elbowDir[1], elbowDir[2]);
        applyArmIk(group, { shoulder: joints[`${side}Shoulder`], elbow: joints[`${side}Elbow`] }, tempGrip, tempPole, WRIST_LENGTH);
        orientJoint(group, joints[`${side}Wrist`], tempPalmDir, DOWN);
      });
      group.updateMatrixWorld(true);
    }

    /** 몸통 기준 위치(허리 관절 기준 값)를 가슴 마디 기준으로 바꿔 그룹 좌표로 (가슴이 휘어도 바가 따라온다) */
    const fromChest = (position, out) => group.worldToLocal(
      joints.chest.localToWorld(out.set(position[0], position[1] - CHEST_OFFSET, position[2])),
    );

    /** 등에 얹는 바벨(스쿼트): 승모근 위에 고정하고, 두 손이 바를 쥐도록 팔 각도를 계산 */
    if (pose.barOnBack && heldRef.current) {
      const { position, gripWidth, elbowDir } = pose.barOnBack;
      group.updateMatrixWorld(true);
      fromChest(position, tempMid);
      group.getWorldQuaternion(tempParentQuat).invert();
      joints.chest.getWorldQuaternion(tempQuat).premultiply(tempParentQuat);
      heldRef.current.position.copy(tempMid);
      heldRef.current.quaternion.copy(tempQuat);

      tempDir.copy(X_AXIS).applyQuaternion(tempQuat);
      [['l', 1], ['r', -1]].forEach(([side, s]) => {
        tempGrip.copy(tempMid).addScaledVector(tempDir, s * gripWidth);
        tempPole.set(s * elbowDir[0], elbowDir[1], elbowDir[2]).applyQuaternion(tempQuat);
        applyArmIk(group, { shoulder: joints[`${side}Shoulder`], elbow: joints[`${side}Elbow`] }, tempGrip, tempPole);
      });
    }

    /** 바 경로(벤치프레스 · 랫풀다운): 바 중앙을 경로를 따라 움직이고, 두 손은 그립 너비를 고정한 채 바를 쥐도록 팔 각도를 계산 */
    if (pose.barPath) {
      const { start: from, end: to, gripWidth, elbowDir } = pose.barPath;
      group.updateMatrixWorld(true);
      fromChest(lerp3(from, to, t), tempMid);
      group.getWorldQuaternion(tempParentQuat).invert();
      joints.chest.getWorldQuaternion(tempQuat).premultiply(tempParentQuat);

      tempDir.copy(X_AXIS).applyQuaternion(tempQuat);
      [['l', 1], ['r', -1]].forEach(([side, s]) => {
        tempGrip.copy(tempMid).addScaledVector(tempDir, s * gripWidth);
        tempPole.set(s * elbowDir[0], elbowDir[1], elbowDir[2]).applyQuaternion(tempQuat);
        applyArmIk(group, { shoulder: joints[`${side}Shoulder`], elbow: joints[`${side}Elbow`] }, tempGrip, tempPole);
      });
      group.updateMatrixWorld(true);
    }

    /**
     * 오버핸드 그립(바벨 · 랫풀다운 바): 손등이 바깥, 손바닥이 몸 반대쪽을 향하고 두 엄지가 서로 마주 보게 손목을 돌린다.
     * - 손끝(-y)은 팔뚝 방향(팔꿈치 → 손목)을 잇고, 손 가로축(+x)은 왼손 → 오른손 방향(바 방향)과 나란하게
     * - 손바닥(+z) = 팔뚝 방향 × 바 방향 (예: 데드리프트는 몸 쪽, 벤치프레스는 발 쪽, 랫풀다운은 앞쪽)
     */
    if (OVERHAND_HELD.includes(held)) {
      group.updateMatrixWorld(true);
      const leftWrist = toLocal(joints.lWrist, tempLeft);
      const rightWrist = toLocal(joints.rWrist, tempRight);
      tempDir.subVectors(rightWrist, leftWrist).normalize();
      [['l', leftWrist], ['r', rightWrist]].forEach(([side, wristPos]) => {
        const elbowPos = toLocal(joints[`${side}Elbow`], tempAnkle);
        tempToe.subVectors(wristPos, elbowPos).normalize();
        tempPalmDir.crossVectors(tempToe, tempDir);
        orientJoint(group, joints[`${side}Wrist`], tempToe, tempPalmDir);
      });
      group.updateMatrixWorld(true);
    }

    /** 바벨 · 손잡이: 두 손 가운데에 두고 두 손을 잇는 방향으로 */
    if (isBar && !pose.barOnBack && heldRef.current) {
      const left = toLocal(joints.lGrip, tempLeft);
      const right = toLocal(joints.rGrip, tempRight);
      tempMid.addVectors(left, right).multiplyScalar(0.5);
      tempDir.subVectors(left, right).normalize();
      heldRef.current.position.copy(tempMid);
      heldRef.current.quaternion.setFromUnitVectors(X_AXIS, tempDir);

      /** 케이블: 손잡이 ~ 도르래 */
      if (cableAnchor && cableRef.current) {
        tempDir.set(...cableAnchor).sub(tempMid);
        const length = tempDir.length();
        cableRef.current.position.copy(tempMid).addScaledVector(tempDir, 0.5);
        cableRef.current.quaternion.setFromUnitVectors(Y_AXIS, tempDir.normalize());
        cableRef.current.scale.set(1, length, 1);
      }
    }

    /** 덤벨: 각 손에 붙인다. dumbbellDir 이 있으면 손잡이를 그 방향으로 고정, 없으면 손 방향을 따른다 */
    if (held === 'dumbbells') {
      group.getWorldQuaternion(tempParentQuat).invert();
      if (pose.dumbbellDir) tempDir.set(...pose.dumbbellDir).normalize();
      [[joints.lGrip, leftBellRef.current], [joints.rGrip, rightBellRef.current]].forEach(([grip, bell]) => {
        if (!bell) return;
        toLocal(grip, bell.position);
        if (pose.dumbbellDir) {
          bell.quaternion.setFromUnitVectors(X_AXIS, tempDir);
        } else {
          bell.quaternion.copy(tempParentQuat).multiply(grip.getWorldQuaternion(tempQuat));
        }
      });
    }

    /** 발판: 두 발바닥 가운데에 붙는다 */
    if (footPlate && plateRef.current) {
      const left = toLocal(joints.lAnkle, tempLeft);
      const right = toLocal(joints.rAnkle, tempRight);
      tempDir.set(...footPlate.normal).normalize();
      plateRef.current.position.addVectors(left, right).multiplyScalar(0.5).addScaledVector(tempDir, 0.09);
      plateRef.current.quaternion.setFromUnitVectors(Y_AXIS, tempDir);
    }
  });

  /** 덤벨 한 개 (손잡이가 손의 x축 방향) */
  const renderDumbbell = (ref) => (
    <group ref={ ref }>
      <EquipmentPiece shape="cylinder" args={ [0.016, 0.016, 0.16, 12] } rotation={ ALONG_X } tone="metal" />
      <EquipmentPiece shape="cylinder" args={ [0.06, 0.06, 0.07, 6] } position={ [0.1, 0, 0] } rotation={ ALONG_X } tone="plate" />
      <EquipmentPiece shape="cylinder" args={ [0.06, 0.06, 0.07, 6] } position={ [-0.1, 0, 0] } rotation={ ALONG_X } tone="plate" />
    </group>
  );

  return (
    <group ref={ groupRef }>
      <MannequinBody jointRefs={ jointRefs } muscles={ pose.muscles } handPose={ handPose } />

      { equipment.map((piece, index) => (
        <EquipmentPiece key={ `${piece.shape}-${index}` } { ...piece } />
      )) }

      { held === 'barbell' && (
        <group ref={ heldRef }>
          <EquipmentPiece shape="cylinder" args={ [0.015, 0.015, 2.0, 12] } rotation={ ALONG_X } tone="metal" />
          { [1, -1].map((s) => (
            <group key={ s }>
              <EquipmentPiece shape="cylinder" args={ [0.026, 0.026, 0.38, 12] } position={ [s * 0.8, 0, 0] } rotation={ ALONG_X } tone="metal" />
              <EquipmentPiece shape="cylinder" args={ [0.2, 0.2, 0.05, 32] } position={ [s * 0.66, 0, 0] } rotation={ ALONG_X } tone="plate" />
              <EquipmentPiece shape="cylinder" args={ [0.16, 0.16, 0.04, 32] } position={ [s * 0.71, 0, 0] } rotation={ ALONG_X } tone="pad" />
            </group>
          )) }
        </group>
      ) }

      { held === 'lat-bar' && (
        <group ref={ heldRef }>
          <EquipmentPiece shape="cylinder" args={ [0.016, 0.016, 1.1, 12] } rotation={ ALONG_X } tone="metal" />
          <EquipmentPiece shape="cylinder" args={ [0.024, 0.024, 0.16, 12] } position={ [0.45, 0, 0] } rotation={ ALONG_X } tone="pad" />
          <EquipmentPiece shape="cylinder" args={ [0.024, 0.024, 0.16, 12] } position={ [-0.45, 0, 0] } rotation={ ALONG_X } tone="pad" />
        </group>
      ) }

      { held === 'v-handle' && (
        <group ref={ heldRef }>
          <EquipmentPiece shape="cylinder" args={ [0.02, 0.02, 0.3, 12] } rotation={ ALONG_X } tone="pad" />
          <EquipmentPiece shape="box" args={ [0.05, 0.03, 0.14] } position={ [0, 0, 0.06] } tone="metal" />
        </group>
      ) }

      { held === 'dumbbells' && (
        <>
          { renderDumbbell(leftBellRef) }
          { renderDumbbell(rightBellRef) }
        </>
      ) }

      { cableAnchor && isBar && (
        <mesh ref={ cableRef } material={ EQUIPMENT_MATERIALS.cable }>
          <cylinderGeometry args={ [0.006, 0.006, 1, 6] } />
        </mesh>
      ) }

      { footPlate && (
        <group ref={ plateRef }>
          <EquipmentPiece shape="box" args={ footPlate.size } tone="frame" />
        </group>
      ) }
    </group>
  );
}

export default PostureRig;
