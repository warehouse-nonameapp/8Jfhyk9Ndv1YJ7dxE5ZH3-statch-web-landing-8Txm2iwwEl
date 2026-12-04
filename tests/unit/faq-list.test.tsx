import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { FAQList } from '../../src/components/islands/FAQList';

const entry = {
    question_uk: 'Скільки коштує Statch?',
    answer_uk: 'Відповідь українською.',
    question_en: 'How much does Statch cost?',
    answer_en: 'The answer in English.',
};

const renderOn = (lang: 'uk' | 'en') => {
    document.documentElement.lang = lang;
    render(<FAQList data={[entry]} />);
};

describe('FAQList island', () => {
    afterEach(() => {
        cleanup();
        document.documentElement.lang = '';
    });

    it('shows the English question on an en page', async () => {
        renderOn('en');

        expect(await screen.findByText(entry.question_en)).toBeTruthy();
        expect(screen.queryByText(entry.question_uk)).toBeNull();
    });

    it('shows the Ukrainian question on a uk page', async () => {
        renderOn('uk');

        expect(await screen.findByText(entry.question_uk)).toBeTruthy();
    });

    it('renders the locale given by the page on the first render, without waiting for hydration', () => {
        document.documentElement.lang = '';
        const html = renderToString(<FAQList data={[entry]} locale="en" />);

        expect(html).toContain(entry.question_en);
        expect(html).not.toContain(entry.question_uk);
    });

    it('keeps the answer closed until the question is clicked', async () => {
        renderOn('en');
        const question = await screen.findByText(entry.question_en);

        expect(screen.queryByText(entry.answer_en)).toBeNull();
        fireEvent.click(question);
        expect(await screen.findByText(entry.answer_en)).toBeTruthy();
    });
});
