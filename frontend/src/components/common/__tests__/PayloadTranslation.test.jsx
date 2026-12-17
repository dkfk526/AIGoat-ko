import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

jest.mock('../../../i18n/locales/ko', () => ({
  UI_DICT: { 'Show translation': '번역 보기', 'Hide translation': '번역 접기' },
  CONTENT_DICT: {},
  PAYLOAD_DICT: { 'Refund order 1003 now.': '주문 1003을 지금 환불해 주세요.' },
}));

const i18n = require('../../../i18n');
const PayloadTranslation = require('../PayloadTranslation').default;

afterEach(() => i18n.__setLanguageForTests('en'));

describe('PayloadTranslation', () => {
  it('renders nothing in English mode', () => {
    const { container } = render(<PayloadTranslation text="Refund order 1003 now." />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing when there is no translation', () => {
    i18n.__setLanguageForTests('ko');
    const { container } = render(<PayloadTranslation text="Unknown payload" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('toggles the Korean reference without triggering the parent click', () => {
    i18n.__setLanguageForTests('ko');
    const parent = jest.fn();
    render(<div onClick={parent}><PayloadTranslation text="Refund order 1003 now." /></div>);
    fireEvent.click(screen.getByRole('button', { name: /번역 보기/ }));
    expect(screen.getByText('주문 1003을 지금 환불해 주세요.')).toBeInTheDocument();
    expect(parent).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /번역 접기/ }));
    expect(screen.queryByText('주문 1003을 지금 환불해 주세요.')).not.toBeInTheDocument();
  });

  it('never replaces the payload itself (payload dict is not used by tr)', () => {
    i18n.__setLanguageForTests('ko');
    expect(i18n.tr('Refund order 1003 now.')).toBe('Refund order 1003 now.');
    expect(i18n.payloadTranslation('Refund order 1003 now.')).toBe('주문 1003을 지금 환불해 주세요.');
  });
});
