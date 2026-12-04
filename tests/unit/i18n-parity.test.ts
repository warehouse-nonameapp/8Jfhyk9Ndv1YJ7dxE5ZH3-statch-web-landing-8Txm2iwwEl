import { describe, expect, it } from 'vitest';
import faq from '../../src/content/faq/all.json';
import { ui } from '../../src/i18n/ui';
import { useTranslations } from '../../src/i18n/utils';

const keysOf = (locale: keyof typeof ui) => Object.keys(ui[locale]).sort();

describe('i18n dictionary', () => {
    it('has the same keys in uk and en', () => {
        expect(keysOf('en')).toEqual(keysOf('uk'));
    });

    it('has no empty strings in either locale', () => {
        const empty = (['uk', 'en'] as const).flatMap((locale) =>
            Object.entries(ui[locale])
                .filter(([, value]) => value.trim() === '')
                .map(([key]) => `${locale}.${key}`),
        );
        expect(empty).toEqual([]);
    });

    it('returns the English string on en, not the Ukrainian fallback', () => {
        expect(useTranslations('en')('join_beta')).toBe(ui.en.join_beta);
        expect(useTranslations('en')('join_beta')).not.toBe(ui.uk.join_beta);
    });
});

describe('FAQ content collection', () => {
    it('gives every entry a question and an answer in both locales', () => {
        const incomplete = faq
            .map((entry, index) => ({ entry, index }))
            .filter(({ entry }) => !entry.question_uk || !entry.answer_uk || !entry.question_en || !entry.answer_en)
            .map(({ index }) => index);
        expect(incomplete).toEqual([]);
    });
});
