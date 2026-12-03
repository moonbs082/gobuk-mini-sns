import Box from '@mui/material/Box';
import { getStretchesForParts } from '../../utils/stretch-data.js';

/**
 * StretchGuide 컴포넌트 - 키우고 싶은 부위에 맞춘 운동 전 · 후 추천 스트레칭 종목
 * (추천 운동과 같은 칩 형태로 종목 이름만 보여준다)
 *
 * Props:
 * @param {string[]} targetParts - 키우고 싶은 부위 값 목록 [Required]
 *
 * Example usage:
 * <StretchGuide targetParts={ body.targetParts } />
 */
function StretchGuide({ targetParts }) {
  const { warmUp, coolDown } = getStretchesForParts(targetParts);
  const groups = [
    { key: 'warmUp', label: '운동 전 (몸 풀기)', items: warmUp },
    { key: 'coolDown', label: '운동 후 (근육 풀기)', items: coolDown },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      { groups.map((group) => (
        <Box key={ group.key }>
          <Box sx={{ fontSize: '0.8rem', fontWeight: 800, color: 'text.secondary', mb: 1 }}>{ group.label }</Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            { group.items.map((stretch) => (
              <Box
                key={ stretch.id }
                sx={{ px: 1.75, py: 0.75, borderRadius: 5, border: 2, borderColor: 'primary.main', fontWeight: 700, fontSize: '0.9rem' }}
              >
                { stretch.name }
              </Box>
            )) }
          </Box>
        </Box>
      )) }
    </Box>
  );
}

export default StretchGuide;
