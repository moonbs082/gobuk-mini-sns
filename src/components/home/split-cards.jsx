import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useMiniSnsNavigate } from '../../hooks/use-mini-sns-navigate.js';
import { SPLIT_PANELS } from '../../utils/split-panels.js';

/**
 * SplitCards 컴포넌트 - 좁은 화면(md 미만) 전용 before / <after> 바로가기 카드 두 장
 * 넓은 화면의 SplitBackground 좌우 패널과 같은 역할(메뉴)을 모바일에서 대신한다.
 * before → 신체 분석, <after> → 운동 기록표
 *
 * Props: 없음
 *
 * Example usage:
 * <SplitCards />
 */
function SplitCards() {
  const navigate = useMiniSnsNavigate();

  return (
    <Box sx={{ display: { xs: 'grid', md: 'none' }, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
      { SPLIT_PANELS.map((panel) => {
        const isLeft = panel.edge === 'left';

        return (
          <ButtonBase
            key={ panel.key }
            onClick={ () => navigate(panel.path) }
            sx={{
              position: 'relative',
              display: 'block',
              overflow: 'hidden',
              textAlign: 'left',
              minHeight: 168,
              p: 2,
              borderRadius: 4,
              border: 1,
              borderColor: 'grey.200',
              bgcolor: isLeft ? '#ffffff' : '#f2f2f2',
              color: 'text.primary',
              transition: 'border-color 0.3s ease',
              '&:hover, &.Mui-focusVisible': { borderColor: 'secondary.main' },
              '&:hover .split-cards__title, &.Mui-focusVisible .split-cards__title': { color: 'secondary.main' },
            }}
          >
            {/* 인물 사진: 카드 오른쪽에 흐리게 */}
            <Box
              component="img"
              src={ panel.image }
              alt=""
              sx={{
                position: 'absolute',
                right: 0,
                bottom: 0,
                height: '100%',
                aspectRatio: '4.5 / 10',
                objectFit: 'cover',
                objectPosition: 'center top',
                opacity: 0.45,
                maskImage: 'linear-gradient(90deg, transparent, #000 60%)',
                WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 60%)',
              }}
            />
            <Box sx={{ position: 'relative' }}>
              <Box
                className="split-cards__title"
                sx={{ fontWeight: 900, fontSize: '1.7rem', lineHeight: 1, letterSpacing: '-0.04em', transition: 'color 0.3s ease' }}
              >
                { panel.title }
              </Box>
              <Box sx={{ mt: 1, color: 'text.secondary', fontSize: '0.8rem', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                { panel.description }
              </Box>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, mt: 1.5, fontWeight: 800, fontSize: '0.85rem', color: 'secondary.main' }}>
                { panel.cta }
                <ArrowForwardIcon sx={{ fontSize: 16 }} />
              </Box>
            </Box>
          </ButtonBase>
        );
      }) }
    </Box>
  );
}

export default SplitCards;
