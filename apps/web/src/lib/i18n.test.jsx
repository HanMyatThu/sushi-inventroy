import { describe, expect, test } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import LanguageSwitch from '../components/LanguageSwitch.jsx';
import PageTitle from '../components/PageTitle.jsx';
import { LanguageProvider, translate } from './i18n.jsx';

describe('language', () => {
  test('translates with placeholders and falls back to English', () => {
    expect(translate('th', 'Hi {name}', { name: 'Noi' })).toBe('สวัสดี Noi');
    expect(translate('th', 'Something not translated')).toBe('Something not translated');
    expect(translate('en', 'Hi {name}', { name: 'Noi' })).toBe('Hi Noi');
  });

  test('switches page titles and remembers the choice', () => {
    localStorage.removeItem('sushi.lang');
    render(
      <LanguageProvider>
        <PageTitle>Ingredients</PageTitle>
        <LanguageSwitch />
      </LanguageProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'ไทย' }));
    expect(screen.getByRole('heading')).toHaveTextContent('วัตถุดิบ');
    expect(localStorage.getItem('sushi.lang')).toBe('th');
    expect(document.documentElement.lang).toBe('th');
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(screen.getByRole('heading')).toHaveTextContent('Ingredients');
  });
});
