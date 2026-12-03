import { useState } from 'react';
import Box from '@mui/material/Box';
import DayWorkoutDetail from './day-workout-detail.jsx';
import WeeklyPlan from './weekly-plan.jsx';

/**
 * WeeklyPlanWithDetail 컴포넌트 - 이번 주 운동 일정 달력 + 날짜 클릭 시 그날의 운동 · 스트레칭 안내
 * (신체분석 결과와 메인 화면이 똑같은 모습으로 함께 사용한다)
 *
 * Props:
 * @param {Array<object>} schedule - buildWeeklySchedule() 결과 [Required]
 * @param {string} fitnessLevel - 운동 수준 (그날 운동의 세트 · 횟수 계산에 사용) [Required]
 *
 * Example usage:
 * <WeeklyPlanWithDetail schedule={ schedule } fitnessLevel={ body.fitnessLevel } />
 */
function WeeklyPlanWithDetail({ schedule, fitnessLevel }) {
  const [selectedDateKey, setSelectedDateKey] = useState('');
  const selectedDay = schedule.find((day) => day.key === selectedDateKey && day.isWorkout);

  /** 같은 날짜를 다시 누르면 상세 안내를 닫는다 */
  const handleSelectDay = (day) => setSelectedDateKey((prev) => (prev === day.key ? '' : day.key));

  return (
    <>
      <WeeklyPlan schedule={ schedule } selectedDateKey={ selectedDateKey } onSelectDay={ handleSelectDay } hasDayList={ false } />
      { selectedDay ? (
        <DayWorkoutDetail key={ selectedDay.key } day={ selectedDay } fitnessLevel={ fitnessLevel } />
      ) : (
        <Box sx={{ mt: 2, p: 1.5, borderRadius: 2, bgcolor: 'grey.100', textAlign: 'center', fontSize: '0.85rem', color: 'text.secondary' }}>
          운동하는 날짜를 누르면 그날 할 운동과 스트레칭을 볼 수 있어요.
        </Box>
      ) }
    </>
  );
}

export default WeeklyPlanWithDetail;
