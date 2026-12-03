import Box from '@mui/material/Box';
import MotionItem from './motion-item.jsx';
import { findStretchPose } from '../../utils/stretch-poses.js';

/**
 * StretchGroup 컴포넌트 - 스트레칭 묶음(운동 전 / 운동 후) 목록
 * 각 칸의 ▼ 버튼으로 스트레칭 3D 동작을 펼쳐 볼 수 있다.
 *
 * Props:
 * @param {string} label - 묶음 이름 [Required]
 * @param {Array<{ id: string, name: string, prescription: string }>} items - 스트레칭 목록 [Required]
 * @param {string} openKey - 지금 펼쳐진 칸의 키 [Optional, 기본값: '']
 * @param {string} keyPrefix - 다른 목록과 칸 키가 겹치지 않게 붙이는 앞글자 [Optional, 기본값: label]
 * @param {function} onToggle - ▼ 버튼 클릭 시 호출 (칸 키 전달) [Required]
 *
 * Example usage:
 * <StretchGroup label="운동 전" items={ plan.warmUp } openKey={ openKey } onToggle={ toggle } />
 */
function StretchGroup({ label, items, openKey = '', keyPrefix = label, onToggle }) {
  return (
    <Box>
      <Box sx={{ fontSize: '0.8rem', fontWeight: 800, color: 'text.secondary', mb: 0.75 }}>{ label }</Box>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
        { items.map((item) => {
          const itemKey = `${keyPrefix}:${item.id}`;
          return (
            <MotionItem
              key={ item.id }
              name={ item.name }
              prescription={ item.prescription }
              pose={ findStretchPose(item.id) }
              isOpen={ openKey === itemKey }
              onToggle={ () => onToggle(itemKey) }
            />
          );
        }) }
      </Box>
    </Box>
  );
}

export default StretchGroup;
