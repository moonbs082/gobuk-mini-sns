import { useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useMiniSnsNavigate } from '../../hooks/use-mini-sns-navigate.js';
import { SPLIT_PANELS } from '../../utils/split-panels.js';

/** 가운데 콘텐츠 열의 절반 너비 (Container maxWidth="sm" = 600px) */
const COLUMN_HALF = 300;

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

/** 호버 강조 전환 (움직임 줄이기 설정 시 끔) */
const TRANSITION = {
  transition: 'opacity 0.4s ease, filter 0.4s ease, transform 0.4s ease, color 0.3s ease',
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
};

/** 사진 바깥쪽 끝 + 위쪽 끝을 흐리게 해서 패널 바탕에 자연스럽게 녹인다 */
const fadeMask = (edge) => `linear-gradient(${edge === 'left' ? '90deg' : '270deg'}, transparent, #000 30%), linear-gradient(180deg, transparent, #000 18%)`;

/**
 * SplitBackground 컴포넌트 - 홈 화면 뒤 바탕 (넓은 화면 전용, 화면에 고정)
 * 가운데 콘텐츠 열을 사이에 두고 왼쪽엔 마른 남자 사진 + "before",
 * 오른쪽엔 근육질 남자 사진 + "<after>" 를 둬서, 운동 전 · 후가 마주 보는 모양이 된다.
 * 각 패널은 메뉴 역할도 한다: before → 신체 분석, <after> → 운동 기록표.
 * 한쪽에 마우스를 올리면 그쪽이 또렷해지고 반대쪽은 흐려진다.
 * 좁은 화면(md 미만)에서는 양옆 공간이 없으므로 연회색 바탕만 보인다. (대신 SplitCards 가 보임)
 *
 * Props: 없음
 *
 * Example usage:
 * <SplitBackground />
 */
function SplitBackground() {
  const navigate = useMiniSnsNavigate();
  const [hoveredKey, setHoveredKey] = useState(null);

  return (
    <Box sx={{ position: 'fixed', top: 64, left: 0, right: 0, bottom: 0, zIndex: 0, bgcolor: '#f7f7f7', overflow: 'hidden' }}>
      { SPLIT_PANELS.map((panel) => {
        const isLeft = panel.edge === 'left';
        const isHovered = hoveredKey === panel.key;
        const isDimmed = hoveredKey !== null && !isHovered;

        return (
          <ButtonBase
            key={ panel.key }
            aria-label={ `${panel.title} - ${panel.cta}` }
            onClick={ () => navigate(panel.path) }
            onMouseEnter={ () => setHoveredKey(panel.key) }
            onMouseLeave={ () => setHoveredKey(null) }
            onFocus={ () => setHoveredKey(panel.key) }
            onBlur={ () => setHoveredKey(null) }
            sx={{
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              top: 0,
              bottom: 0,
              ...(isLeft ? { left: 0, right: `calc(50% + ${COLUMN_HALF}px)` } : { right: 0, left: `calc(50% + ${COLUMN_HALF}px)` }),
              bgcolor: isLeft ? '#ffffff' : '#f2f2f2',
              overflow: 'hidden',
              textAlign: 'inherit',
              '&.Mui-focusVisible': { outline: '3px solid', outlineColor: 'secondary.main', outlineOffset: -3 },
            }}
          >
            {/* 장식: 왼쪽 붓질 / 오른쪽 코드 조각 */}
            <Box aria-hidden sx={{ position: 'absolute', inset: 0, opacity: isDimmed ? 0.35 : 1, ...TRANSITION }}>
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
            </Box>

            {/* 인물 사진: 콘텐츠 열 쪽 가장자리에 붙이고, 사람이 가운데 오도록 자른다 */}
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
                maxWidth: '100%',
                objectFit: 'cover',
                objectPosition: 'center top',
                maskImage: fadeMask(panel.edge),
                WebkitMaskImage: fadeMask(panel.edge),
                maskComposite: 'intersect',
                WebkitMaskComposite: 'source-in',
                transformOrigin: `${isLeft ? 'right' : 'left'} bottom`,
                transform: isHovered ? 'scale(1.03)' : 'none',
                opacity: isDimmed ? 0.35 : 1,
                filter: isDimmed ? 'grayscale(1)' : 'none',
                ...TRANSITION,
              }}
            />

            {/* 큰 제목 + 설명 + 이동 안내 (lg 이상에서만) */}
            <Box
              sx={{
                display: { xs: 'none', lg: 'block' },
                position: 'absolute',
                top: 48,
                [isLeft ? 'left' : 'right']: 40,
                textAlign: isLeft ? 'left' : 'right',
                color: '#333333',
                opacity: isDimmed ? 0.4 : 1,
                ...TRANSITION,
              }}
            >
              <Box
                sx={{
                  fontWeight: 900,
                  fontSize: { lg: '3.4rem', xl: '4.4rem' },
                  lineHeight: 1,
                  letterSpacing: '-0.045em',
                  color: isHovered ? 'secondary.main' : 'inherit',
                  ...TRANSITION,
                }}
              >
                { panel.title }
              </Box>
              <Box sx={{ mt: 1.5, color: '#8a8a8a', fontSize: '1rem', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                { panel.description }
              </Box>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  mt: 2,
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  color: 'secondary.main',
                  opacity: isHovered ? 1 : 0,
                  transform: isHovered ? 'translateY(0)' : 'translateY(6px)',
                  ...TRANSITION,
                }}
              >
                { panel.cta }
                <ArrowForwardIcon sx={{ fontSize: 18 }} />
              </Box>
            </Box>
          </ButtonBase>
        );
      }) }
    </Box>
  );
}

export default SplitBackground;
