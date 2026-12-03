/**
 * 운동하는 날 하루치 계획(운동 + 스트레칭) 만들기
 * - 운동: 그날 집중 부위에 맞는 운동 목록, 세트·횟수는 운동 수준에 맞춰 조정
 * - 스트레칭: 운동 전(동적) · 운동 후(정적) 부위별 스트레칭
 */
import { EXERCISES } from './exercise-data.js';
import { getPartStretches } from './stretch-data.js';

/** 운동 수준별 세트 · 횟수 (수준을 고르지 않았으면 초급 기준) */
const LEVEL_PRESCRIPTIONS = {
  beginner: { sets: 2, reps: 12, seconds: 20 },
  novice: { sets: 3, reps: 12, seconds: 30 },
  intermediate: { sets: 4, reps: 10, seconds: 45 },
  advanced: { sets: 5, reps: 8, seconds: 60 },
};

/** 시간으로 버티는 운동 (횟수 대신 초로 표시) */
const TIMED_EXERCISE_IDS = ['plank'];

/**
 * 운동 하나의 세트 · 횟수 문구
 * @param {string} exerciseId - 운동 id
 * @param {{ sets: number, reps: number, seconds: number }} prescription - 수준별 처방
 * @returns {string}
 */
function formatPrescription(exerciseId, { sets, reps, seconds }) {
  if (TIMED_EXERCISE_IDS.includes(exerciseId)) return `${sets}세트 × ${seconds}초`;
  return `${sets}세트 × ${reps}회`;
}

/**
 * 하루 운동 계획 만들기
 * @param {string} part - 집중 부위 값 (BODY_PART_OPTIONS 의 value)
 * @param {string} fitnessLevel - 운동 수준 (beginner / novice / intermediate / advanced)
 * @returns {{ exercises: Array<{ id: string, name: string, equipment: string, prescription: string }>, warmUp: object[], coolDown: object[] }}
 */
export function buildDayWorkoutPlan(part, fitnessLevel) {
  const prescription = LEVEL_PRESCRIPTIONS[fitnessLevel] ?? LEVEL_PRESCRIPTIONS.novice;
  const stretches = getPartStretches(part);
  const exercises = EXERCISES
    .filter((exercise) => exercise.parts.includes(part))
    .slice(0, 3)
    .map((exercise) => ({
      id: exercise.id,
      name: exercise.name,
      equipment: exercise.equipment,
      prescription: formatPrescription(exercise.id, prescription),
    }));

  return { exercises, warmUp: stretches.warmUp, coolDown: stretches.coolDown };
}
