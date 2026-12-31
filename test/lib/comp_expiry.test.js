import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { compExpiryAt, hasCompExpiry } from '../../app/lib/comp_expiry.js';

class FakeHaltedError extends Error {
    constructor(message) {
        super(message);
        this.name = 'HaltedError';
    }
}

const z = { errors: { HaltedError: FakeHaltedError } };
const expiryWith = (inputData) => compExpiryAt(z, inputData);

describe('Complimentary tier expiry', function () {
    beforeEach(function () {
        // only Date is faked so nock and other timers keep working
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-12-09T15:30:00.000Z'));
    });

    afterEach(function () {
        vi.useRealTimers();
    });

    describe('hasCompExpiry', function () {
        it.each([[undefined], [''], ['forever']])('is false for %j', function (comped_expiry) {
            expect(hasCompExpiry({ comped_expiry })).toBe(false);
        });

        it.each([['1_month'], ['custom']])('is true for %j', function (comped_expiry) {
            expect(hasCompExpiry({ comped_expiry })).toBe(true);
        });
    });

    describe('compExpiryAt', function () {
        it.each([
            ['1_month', '2027-01-09T00:00:00.000Z'],
            ['3_months', '2027-03-09T00:00:00.000Z'],
            ['6_months', '2027-06-09T00:00:00.000Z'],
            ['1_year', '2027-12-09T00:00:00.000Z'],
        ])('ends a %s comp at the start of the UTC day', function (comped_expiry, expiry_at) {
            expect(expiryWith({ comped_expiry })).toBe(expiry_at);
        });

        it.each([
            ['2027-01-31T10:00:00.000Z', '1_month', '2027-02-28T00:00:00.000Z'],
            ['2028-01-31T10:00:00.000Z', '1_month', '2028-02-29T00:00:00.000Z'],
            ['2027-08-31T10:00:00.000Z', '6_months', '2028-02-29T00:00:00.000Z'],
            ['2028-02-29T10:00:00.000Z', '1_year', '2029-02-28T00:00:00.000Z'],
            ['2027-03-31T10:00:00.000Z', '3_months', '2027-06-30T00:00:00.000Z'],
        ])(
            'uses the last day of a shorter month (from %s, %s)',
            function (now, comped_expiry, expiry_at) {
                vi.setSystemTime(new Date(now));

                expect(expiryWith({ comped_expiry })).toBe(expiry_at);
            },
        );

        it('uses the UTC day, not the local one, late in the UTC day', function () {
            vi.setSystemTime(new Date('2026-12-31T23:59:59.999Z'));

            expect(expiryWith({ comped_expiry: '1_month' })).toBe('2027-01-31T00:00:00.000Z');
        });

        it.each([
            ['2027-03-01T00:00:00-08:00', '2027-03-01T08:00:00.000Z'],
            ['2027-03-01', '2027-03-01T00:00:00.000Z'],
            // today counts: Ghost keeps the tier until the UTC day is over
            ['2026-12-09T00:00:00Z', '2026-12-09T00:00:00.000Z'],
        ])('sends a custom date %s as %s', function (comped_expiry_date, expiry_at) {
            expect(expiryWith({ comped_expiry: 'custom', comped_expiry_date })).toBe(expiry_at);
        });

        it.each([[undefined], ['']])('halts on a blank custom date (%j)', function (date) {
            expect(() => expiryWith({ comped_expiry: 'custom', comped_expiry_date: date })).toThrow(
                expect.objectContaining({
                    name: 'HaltedError',
                    message: expect.stringMatching(/Enter a "Complimentary tier expiry date"/),
                }),
            );
        });

        it('halts on a custom date that is not a date', function () {
            expect(() =>
                expiryWith({ comped_expiry: 'custom', comped_expiry_date: 'next tuesday-ish' }),
            ).toThrow(
                expect.objectContaining({
                    name: 'HaltedError',
                    message: expect.stringMatching(/"next tuesday-ish" is not a date/),
                }),
            );
        });

        it('halts on a custom date before today (UTC)', function () {
            expect(() =>
                expiryWith({ comped_expiry: 'custom', comped_expiry_date: '2026-12-08T23:59:59Z' }),
            ).toThrow(
                expect.objectContaining({
                    name: 'HaltedError',
                    message: expect.stringMatching(/is before today \(UTC\)/),
                }),
            );
        });

        // a mapped value can be anything; Object.prototype keys must not
        // pass for presets
        it.each([['2_weeks'], ['toString']])(
            'halts on an expiry that is not one of the choices (%s)',
            function (comped_expiry) {
                expect(() => expiryWith({ comped_expiry })).toThrow(
                    expect.objectContaining({
                        name: 'HaltedError',
                        message: expect.stringMatching(
                            /is not a "Complimentary tier expiry"\. Use one of: forever, 1_month, 3_months, 6_months, 1_year, custom\./,
                        ),
                    }),
                );
            },
        );
    });
});
