import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Tooltip, Typography } from '@mui/material';
import TranslateIcon from '@mui/icons-material/Translate';
import { refTranslation, tr } from '../../i18n';

/**
 * 영어 원문(예시 프롬프트, 상품 설명, 지식베이스 문서 등 긴 글) 아래에 붙는 "번역 보기".
 * - 마우스를 올리면 툴팁으로 한국어 참고 번역을 보여 준다.
 * - 누르면 원문 아래에 번역을 펼치고, 다시 누르면 접는다.
 * 원문은 그대로 두고, 한국어 화면에서 ref-*.json 에 번역이 있을 때만 나타난다.
 * 짧은 이름·제목에는 RefHover 를 쓴다.
 * note: 펼친 번역 아래 안내 문구. 기본값은 "실제로 보내는 문장은 원문" 안내.
 */
const RefTranslation = ({ text, sx, note }) => {
  const [open, setOpen] = useState(false);
  const ko = refTranslation(typeof text === 'string' ? text : String(text ?? ''));
  if (!ko) return null;

  const body = (
    <Typography component="span" sx={{ display: 'block', fontSize: '0.8125rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
      {ko}
    </Typography>
  );

  return (
    <Box sx={{ mt: 0.25, ...sx }} data-testid="ref-translation">
      <Tooltip
        title={open ? '' : body}
        placement="bottom-start"
        enterDelay={150}
        slotProps={{ tooltip: { sx: { maxWidth: 520 } } }}
      >
        <Button
          size="small"
          onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
          onMouseDown={(e) => e.stopPropagation()}
          startIcon={<TranslateIcon sx={{ fontSize: '0.9rem !important' }} />}
          aria-expanded={open}
          sx={{ minWidth: 0, px: 0.5, py: 0, fontSize: '0.75rem', fontWeight: 500, textTransform: 'none', color: 'text.secondary' }}
        >
          {open ? tr('Hide translation') : tr('Show translation')}
        </Button>
      </Tooltip>
      {open && (
        <Box
          sx={{
            mt: 0.5,
            px: 1,
            py: 0.75,
            borderLeft: 2,
            borderColor: 'primary.main',
            bgcolor: 'action.hover',
            borderRadius: 0.5,
          }}
        >
          {body}
          <Typography component="span" sx={{ display: 'block', mt: 0.5, fontSize: '0.72rem', color: 'text.secondary' }}>
            {note === undefined ? tr('Reference translation. The English original above is what gets sent.') : note}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

RefTranslation.propTypes = {
  text: PropTypes.string,
  sx: PropTypes.object,
  note: PropTypes.node,
};

export default RefTranslation;
