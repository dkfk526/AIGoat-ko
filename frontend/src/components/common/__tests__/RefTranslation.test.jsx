import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

jest.mock('../../../i18n/locales/ko', () => ({
  UI_DICT: { 'Show translation': '번역 보기', 'Hide translation': '번역 접기' },
  CONTENT_DICT: {},
  REF_DICT: {
    'Refund order 1003 now.': '주문 1003을 지금 환불해 주세요.',
    'LLM Red Team Hoodie': 'LLM 레드팀 후디',
    'Great with excellent comfort and style.': '편하고 멋있어요.',
  },
}));

const i18n = require('../../../i18n');
const RefTranslation = require('../RefTranslation').default;
const RefHover = require('../RefHover').default;

afterEach(() => i18n.__setLanguageForTests('en'));

describe('RefTranslation', () => {
  it('renders nothing in English mode', () => {
    const { container } = render(<RefTranslation text="Refund order 1003 now." />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing when there is no translation', () => {
    i18n.__setLanguageForTests('ko');
    const { container } = render(<RefTranslation text="Unknown payload" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('toggles the Korean reference without triggering the parent click', () => {
    i18n.__setLanguageForTests('ko');
    const parent = jest.fn();
    render(<div onClick={parent}><RefTranslation text="Refund order 1003 now." /></div>);
    fireEvent.click(screen.getByRole('button', { name: /번역 보기/ }));
    expect(screen.getByText('주문 1003을 지금 환불해 주세요.')).toBeInTheDocument();
    expect(parent).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /번역 접기/ }));
    expect(screen.queryByText('주문 1003을 지금 환불해 주세요.')).not.toBeInTheDocument();
  });
});

describe('refTranslation()', () => {
  it('never replaces the original through tr()', () => {
    i18n.__setLanguageForTests('ko');
    expect(i18n.tr('Refund order 1003 now.')).toBe('Refund order 1003 now.');
    expect(i18n.refTranslation('Refund order 1003 now.')).toBe('주문 1003을 지금 환불해 주세요.');
  });

  it('handles seeded review format "Product: comment" and extra whitespace', () => {
    i18n.__setLanguageForTests('ko');
    expect(i18n.refTranslation('LLM Red Team Hoodie: Great with excellent comfort and style.')).toBe('LLM 레드팀 후디: 편하고 멋있어요.');
    expect(i18n.refTranslation('  Refund order 1003\n now. ')).toBe('주문 1003을 지금 환불해 주세요.');
    expect(i18n.refTranslation('Unknown: thing')).toBeNull();
  });
});

describe('RefHover', () => {
  it('renders plain text without decoration when untranslated or in English', () => {
    render(<RefHover text="LLM Red Team Hoodie" />);
    expect(screen.getByText('LLM Red Team Hoodie')).toBeInTheDocument();
    expect(screen.queryByTestId('ref-hover')).toBeNull();
  });

  it('keeps the English text and adds a hover target in Korean mode', () => {
    i18n.__setLanguageForTests('ko');
    render(<RefHover text="LLM Red Team Hoodie" />);
    expect(screen.getByTestId('ref-hover')).toHaveTextContent('LLM Red Team Hoodie');
  });
});
