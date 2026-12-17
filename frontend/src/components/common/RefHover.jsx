import React from 'react';
import PropTypes from 'prop-types';
import { Box, Tooltip, Typography } from '@mui/material';
import { refTranslation, tr } from '../../i18n';

/**
 * 짧은 영어 원문(상품 이름, 티켓 제목, 문서 제목, 서버 이름 등)에 마우스를 올리면 한국어 참고 번역을 툴팁으로 보여 준다.
 * 레이아웃은 바꾸지 않고 점선 밑줄만 더한다. 한국어 화면에서 번역이 있을 때만 동작하고, 아니면 children 만 그린다.
 *
 *   <RefHover text={product.name} />                  // 텍스트를 그대로 그림
 *   <RefHover text={product.name}>{custom}</RefHover> // children 을 감쌈
 */
const RefHover = ({ text, children, placement = 'top' }) => {
  const shown = children === undefined ? text : children;
  const ko = refTranslation(typeof text === 'string' ? text : String(text ?? ''));
  if (!ko) return <>{shown}</>;
  return (
    <Tooltip
      placement={placement}
      enterDelay={200}
      describeChild
      slotProps={{ tooltip: { sx: { maxWidth: 480 } } }}
      title={(
        <Box>
          <Typography component="span" sx={{ display: 'block', fontSize: '0.8125rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{ko}</Typography>
          <Typography component="span" sx={{ display: 'block', mt: 0.25, fontSize: '0.7rem', opacity: 0.75 }}>{tr('Reference translation')}</Typography>
        </Box>
      )}
    >
      <Box
        component="span"
        data-testid="ref-hover"
        sx={{ textDecoration: 'underline dotted', textUnderlineOffset: '3px', textDecorationColor: 'rgba(127,127,127,0.7)', cursor: 'help' }}
      >
        {shown}
      </Box>
    </Tooltip>
  );
};

RefHover.propTypes = {
  text: PropTypes.string,
  children: PropTypes.node,
  placement: PropTypes.string,
};

export default RefHover;
