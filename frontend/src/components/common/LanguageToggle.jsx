import React from 'react';
import { Button, Tooltip } from '@mui/material';
import TranslateIcon from '@mui/icons-material/Translate';
import { getLanguage, setLanguage } from '../../i18n';

/** 한국어 <-> English 전환. 선택은 localStorage 에 저장되고 페이지를 새로고침한다. */
const LanguageToggle = ({ sx }) => {
  const lang = getLanguage();
  const next = lang === 'ko' ? 'en' : 'ko';
  return (
    <Tooltip title={lang === 'ko' ? 'Switch to English' : '한국어로 보기'}>
      <Button
        size="small"
        onClick={() => setLanguage(next)}
        startIcon={<TranslateIcon sx={{ fontSize: '1rem !important' }} />}
        aria-label={lang === 'ko' ? 'Switch to English' : '한국어로 보기'}
        data-testid="language-toggle"
        sx={{ minWidth: 0, px: 1, ml: 0.5, color: 'text.secondary', fontWeight: 600, textTransform: 'none', ...sx }}
      >
        {lang === 'ko' ? 'EN' : '한국어'}
      </Button>
    </Tooltip>
  );
};

export default LanguageToggle;
