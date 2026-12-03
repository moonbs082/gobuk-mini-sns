import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Posture3DViewer from '../exercise/posture-3d-viewer.jsx';

/** 스트레칭 3D 범례 이름 (운동은 기본값 주동근 · 보조근) */
const STRETCH_LEGEND_LABELS = { primary: '주로 쓰는 근육', secondary: '함께 늘어나는 근육' };

/**
 * MotionItem 컴포넌트 - 운동 · 스트레칭 한 칸
 * 칸(배너)이나 우측 하단의 ▼ 버튼을 누르면 칸 아래로 3D 동작이 펼쳐지고, 다시 누르면 접힌다.
 *
 * Props:
 * @param {string} name - 종목 이름 [Required]
 * @param {string} subText - 이름 아래 작은 설명 (기구 등) [Optional]
 * @param {string} prescription - 세트 · 횟수 · 시간 [Optional]
 * @param {string} exerciseId - 운동 id (운동 3D 자세를 찾을 때 사용) [Optional]
 * @param {object} pose - 스트레칭 3D 자세 데이터 (있으면 스트레칭으로 표시) [Optional]
 * @param {boolean} isOpen - 3D 동작 펼침 여부 [Optional, 기본값: false]
 * @param {function} onToggle - 칸 또는 ▼ 버튼 클릭 시 호출 [Required]
 *
 * Example usage:
 * <MotionItem name="스쿼트" prescription="3세트 × 12회" exerciseId="squat" isOpen={ isOpen } onToggle={ toggle } />
 */
function MotionItem({ name, subText, prescription, exerciseId, pose, isOpen = false, onToggle }) {
  return (
    <Box
      component="li"
      onClick={ onToggle }
      sx={{
        position: 'relative',
        borderRadius: 2,
        bgcolor: 'grey.100',
        px: 1.75,
        pt: 1.25,
        pb: 4.5,
        cursor: 'pointer',
        transition: 'background-color 0.15s ease',
        '&:hover': { bgcolor: 'grey.200' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ fontWeight: 800, fontSize: '0.95rem' }}>{ name }</Box>
          { subText && <Box sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>{ subText }</Box> }
        </Box>
        { prescription && (
          <Box sx={{ flexShrink: 0, fontWeight: 900, fontSize: '0.9rem', color: 'secondary.main' }}>{ prescription }</Box>
        ) }
      </Box>

      <Collapse in={ isOpen } unmountOnExit>
        {/* 3D 화면을 드래그 · 클릭할 때는 칸이 접히지 않도록 클릭이 칸까지 전달되지 않게 막는다 */}
        <Box sx={{ mt: 1.5, cursor: 'default' }} onClick={ (event) => event.stopPropagation() }>
          <Posture3DViewer
            exerciseId={ exerciseId }
            exerciseName={ name }
            pose={ pose }
            legendLabels={ pose ? STRETCH_LEGEND_LABELS : undefined }
          />
        </Box>
      </Collapse>

      <IconButton
        size="small"
        aria-label={ isOpen ? `${name} 3D 동작 접기` : `${name} 3D 동작 보기` }
        aria-expanded={ isOpen }
        onClick={ (event) => {
          /** 칸 클릭과 겹쳐 두 번 토글되지 않도록 */
          event.stopPropagation();
          onToggle();
        } }
        sx={{ position: 'absolute', right: 6, bottom: 4, color: 'primary.main' }}
      >
        <ExpandMoreIcon sx={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
      </IconButton>
    </Box>
  );
}

export default MotionItem;
