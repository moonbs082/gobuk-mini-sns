import Box from '@mui/material/Box';
import afterImage from '../../assets/hero-after.jpg';
import beforeImage from '../../assets/hero-before.jpg';

/** 가운데 콘텐츠 열의 절반 너비 (Container maxWidth="sm" = 600px) */
const COLUMN_HALF = 300;

/** 좌우 패널 (before: 마른 몸의 왼쪽 절반 / after: 근육질 몸의 오른쪽 절반) */
const PANELS = [
  {
    key: 'before',
    title: 'before',
    description: '운동을 시작하기 전,\n가늘고 힘없는 몸.',
    image: beforeImage,
    edge: 'left',
  },
  {
    key: 'after',
    title: '<after>',
    description: '기록이 쌓여 완성되는\n탄탄한 근육.',
    image: afterImage,
    edge: 'right',
  },
];

/** 오른쪽 아래에 흐리게 까는 운동 기록 코드 조각 */
const CODE_LINES = [
  { text: '<set reps="12">', size: '0.95rem', indent: 3 },
  { text: 'squat: 120kg;', size: '1rem', indent: 0 },
  { text: 'SETS 5  REPS 5', size: '1.5rem', indent: 1 },
  { text: 'protein: 150g;', size: '1rem', indent: 4 },
];

/** 왼쪽 아래에 까는 붓질 느낌 색 조각 */
const PAINT_STROKES = [
  { color: '#f2c14e', left: '6%', bottom: 90, width: 140, rotate: -58 },
  { color: '#8fc1c9', left: '14%', bottom: 30, width: 150, rotate: -64 },
  { color: '#f0a7a0', left: '-4%', bottom: 20, width: 160, rotate: -40 },
  { color: '#e0574f', left: '18%', bottom: 150, width: 70, rotate: -70 },
];

/** 잘린 팔 · 몸 바깥쪽 끝을 흐리게 */
const fadeMask = (edge) => `linear-gradient(${edge === 'left' ? '90deg' : '270deg'}, transparent, #000 30%)`;

/**
 * SplitBackground 컴포넌트 - 홈 화면 뒤 바탕 (넓은 화면 전용, 화면에 고정)
 * 가운데 콘텐츠 열을 사이에 두고 왼쪽엔 마른 몸의 왼쪽 절반 + "before",
 * 오른쪽엔 근육질 몸의 오른쪽 절반 + "<after>" 를 둬서, 콘텐츠 열이 몸을 반으로 가르는 모양이 된다.
 * 좁은 화면(md 미만)에서는 양옆 공간이 없으므로 연회색 바탕만 보인다.
 *
 * Props: 없음
 *
 * Example usage:
 * <SplitBackground />
 */
function SplitBackground() {
  return (
    <Box aria-hidden sx={{ position: 'fixed', top: 64, left: 0, right: 0, bottom: 0, zIndex: 0, bgcolor: '#f7f7f7', overflow: 'hidden' }}>
      { PANELS.map((panel) => {
        const isLeft = panel.edge === 'left';
        return (
          <Box
            key={ panel.key }
            sx={{
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              top: 0,
              bottom: 0,
              ...(isLeft ? { left: 0, right: `calc(50% + ${COLUMN_HALF}px)` } : { right: 0, left: `calc(50% + ${COLUMN_HALF}px)` }),
              bgcolor: isLeft ? '#ffffff' : '#f2f2f2',
            }}
          >
            {/* 장식: 왼쪽 붓질 / 오른쪽 코드 조각 */}
            { isLeft ? PAINT_STROKES.map((stroke) => (
              <Box
                key={ stroke.color }
                sx={{
                  position: 'absolute',
                  left: stroke.left,
                  bottom: stroke.bottom,
                  width: stroke.width,
                  height: 26,
                  borderRadius: '40% 60% 55% 45%',
                  bgcolor: stroke.color,
                  opacity: 0.5,
                  filter: 'blur(1.5px)',
                  transform: `rotate(${stroke.rotate}deg)`,
                }}
              />
            )) : (
              <Box sx={{ position: 'absolute', right: 32, bottom: 36, textAlign: 'right', fontFamily: '"Courier New", monospace', color: '#bdbdbd', lineHeight: 1.45 }}>
                { CODE_LINES.map((line) => (
                  <Box key={ line.text } sx={{ fontSize: line.size, pl: line.indent, whiteSpace: 'nowrap' }}>{ line.text }</Box>
                )) }
              </Box>
            ) }

            {/* 몸 절반: 콘텐츠 열 쪽 가장자리에 몸 가운데 선이 오도록 붙인다 */}
            <Box
              component="img"
              src={ panel.image }
              alt=""
              sx={{
                position: 'absolute',
                bottom: 0,
                [isLeft ? 'right' : 'left']: 0,
                height: '88%',
                aspectRatio: '4.5 / 10',
                objectFit: 'cover',
                objectPosition: isLeft ? 'left' : 'right',
                mixBlendMode: 'multiply',
                maskImage: fadeMask(panel.edge),
                WebkitMaskImage: fadeMask(panel.edge),
              }}
            />

            {/* 큰 제목 + 설명 (lg 이상에서만) */}
            <Box
              sx={{
                display: { xs: 'none', lg: 'block' },
                position: 'absolute',
                top: 48,
                [isLeft ? 'left' : 'right']: 40,
                textAlign: isLeft ? 'left' : 'right',
                color: '#333333',
              }}
            >
              <Box sx={{ fontWeight: 900, fontSize: { lg: '3.4rem', xl: '4.4rem' }, lineHeight: 1, letterSpacing: '-0.045em' }}>
                { panel.title }
              </Box>
              <Box sx={{ mt: 1.5, color: '#8a8a8a', fontSize: '1rem', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                { panel.description }
              </Box>
            </Box>
          </Box>
        );
      }) }
    </Box>
  );
}

export default SplitBackground;
