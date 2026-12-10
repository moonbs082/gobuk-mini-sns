import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { useMiniSnsNavigate } from '../../hooks/use-mini-sns-navigate.js';

/** 저작권 표기 연도 (페이지를 불러올 때 한 번만 계산) */
const CURRENT_YEAR = new Date().getFullYear();

/** 푸터에 한 번 더 보여주는 주요 메뉴 */
const FOOTER_LINKS = [
  { path: '/', label: '홈' },
  { path: '/me', label: '마이페이지' },
  { path: '/workout-log', label: '운동 기록표' },
  { path: '/exercises', label: '운동 자세' },
  { path: '/posts', label: '커뮤니티' },
];

/**
 * AppFooter 컴포넌트 - 페이지 맨 아래 푸터
 * 주요 메뉴를 한 번 더 보여주고, "맨 위로" 버튼으로 긴 페이지에서도 길을 잃지 않게 한다.
 *
 * Props: 없음
 *
 * Example usage:
 * <AppFooter />
 */
function AppFooter() {
  const navigate = useMiniSnsNavigate();

  const handleScrollTop = () => {
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: isReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <Box
      component="footer"
      sx={{ position: 'relative', zIndex: 1, bgcolor: 'primary.main', color: 'grey.400', borderTop: 1, borderColor: 'grey.800', py: { xs: 3, md: 4 } }}
    >
      <Container maxWidth="sm" sx={{ px: { xs: 2, md: 3 } }}>
        <Box component="nav" aria-label="푸터 메뉴" sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: { xs: 0.5, md: 1 } }}>
          { FOOTER_LINKS.map((link) => (
            <Button
              key={ link.path }
              size="small"
              onClick={ () => navigate(link.path) }
              sx={{ color: 'grey.300', fontWeight: 700, '&:hover': { color: 'common.white' } }}
            >
              { link.label }
            </Button>
          )) }
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2, fontSize: '0.8rem' }}>
          <Box>
            © { CURRENT_YEAR } Building Healthy <Box component="span" sx={{ color: 'secondary.main' }}>Muscles</Box>
          </Box>
          <Button
            size="small"
            endIcon={ <KeyboardArrowUpIcon /> }
            onClick={ handleScrollTop }
            sx={{ color: 'grey.300', '&:hover': { color: 'common.white' } }}
          >
            맨 위로
          </Button>
        </Box>
      </Container>
    </Box>
  );
}

export default AppFooter;
