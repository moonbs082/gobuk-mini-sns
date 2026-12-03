import { useState } from 'react';
import Box from '@mui/material/Box';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import SelfImprovementIcon from '@mui/icons-material/SelfImprovement';
import MotionItem from './motion-item.jsx';
import StretchGroup from './stretch-group.jsx';
import { buildDayWorkoutPlan } from '../../utils/day-workout-plan.js';

/**
 * DayWorkoutDetail 컴포넌트 - 선택한 운동 날의 운동 · 스트레칭 안내
 * 각 칸의 ▼ 버튼으로 3D 동작을 펼쳐 볼 수 있다. (한 번에 한 칸만 펼침)
 *
 * Props:
 * @param {object} day - buildWeeklySchedule() 의 하루 항목 { dayName, dateNumber, focus, part } [Required]
 * @param {string} fitnessLevel - 운동 수준 (세트·횟수 조정용) [Optional, 기본값: '']
 *
 * Example usage:
 * <DayWorkoutDetail day={ selectedDay } fitnessLevel={ body.fitnessLevel } />
 */
function DayWorkoutDetail({ day, fitnessLevel = '' }) {
  const [openKey, setOpenKey] = useState('');
  const plan = buildDayWorkoutPlan(day.part, fitnessLevel);

  /** 같은 칸을 다시 누르면 접고, 다른 칸을 누르면 그 칸만 펼친다 */
  const handleToggle = (key) => setOpenKey((prev) => (prev === key ? '' : key));

  return (
    <Box sx={{ mt: 2, p: { xs: 2, md: 2.5 }, borderRadius: 3, border: 2, borderColor: 'primary.main', bgcolor: 'background.paper' }}>
      <Box sx={{ fontWeight: 900, fontSize: { xs: '1rem', md: '1.1rem' }, mb: 2 }}>
        { day.dayName }요일 { day.dateNumber }일 · { day.focus }
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontWeight: 800, mb: 1 }}>
        <FitnessCenterIcon sx={{ fontSize: 20, color: 'primary.main' }} />
        해야 할 운동
      </Box>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mb: 2.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
        { plan.exercises.map((exercise) => {
          const itemKey = `exercise:${exercise.id}`;
          return (
            <MotionItem
              key={ exercise.id }
              name={ exercise.name }
              subText={ exercise.equipment }
              prescription={ exercise.prescription }
              exerciseId={ exercise.id }
              isOpen={ openKey === itemKey }
              onToggle={ () => handleToggle(itemKey) }
            />
          );
        }) }
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontWeight: 800, mb: 1 }}>
        <SelfImprovementIcon sx={{ fontSize: 20, color: 'primary.main' }} />
        스트레칭
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <StretchGroup label="운동 전 (몸 풀기)" keyPrefix="warmUp" items={ plan.warmUp } openKey={ openKey } onToggle={ handleToggle } />
        <StretchGroup label="운동 후 (근육 풀기)" keyPrefix="coolDown" items={ plan.coolDown } openKey={ openKey } onToggle={ handleToggle } />
      </Box>
    </Box>
  );
}

export default DayWorkoutDetail;
