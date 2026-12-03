import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

/**
 * StretchVideoDialog 컴포넌트 - 스트레칭 배너를 눌렀을 때 따라 할 영상을 보여줌
 *
 * Props:
 * @param {object | null} stretch - 보여줄 스트레칭 { name, dose, videoId } (null 이면 닫힘) [Required]
 * @param {function} onClose - 닫기 버튼 / 바깥 클릭 시 실행할 함수 [Required]
 *
 * Example usage:
 * <StretchVideoDialog stretch={ selectedStretch } onClose={ () => setSelectedStretch(null) } />
 */
function StretchVideoDialog({ stretch, onClose }) {
  return (
    <Dialog open={ Boolean(stretch) } onClose={ onClose } fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800, pr: 6 }}>
        { stretch?.name }
        <Box component="span" sx={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'text.secondary' }}>
          { stretch?.dose }
        </Box>
        <IconButton aria-label="닫기" onClick={ onClose } sx={{ position: 'absolute', top: 12, right: 12 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        { stretch && (
          <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 3, overflow: 'hidden', bgcolor: 'common.black' }}>
            <Box
              component="iframe"
              src={ `https://www.youtube.com/embed/${stretch.videoId}?autoplay=1&rel=0` }
              title={ `${stretch.name} 영상` }
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
            />
          </Box>
        ) }
      </DialogContent>
    </Dialog>
  );
}

export default StretchVideoDialog;
