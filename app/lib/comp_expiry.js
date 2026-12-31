// How long a complimentary tier lasts, from the "Complimentary tier expiry"
// inputs of Create Member and Update Member. Ghost stores the end as the tier's
// `expiry_at` and a daily Ghost job removes complimentary tiers once that
// moment is before the start of the current UTC day.

const FOREVER = 'forever';
const CUSTOM = 'custom';

// The presets, as months from today. Like Ghost Admin's own "Add
// complimentary subscription" durations, each ends at the start of the UTC
// day that many months away.
const PRESET_MONTHS = {
    '1_month': 1,
    '3_months': 3,
    '6_months': 6,
    '1_year': 12,
};

const startOfUTCDay = (date) =>
    new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

// Adds whole months to a UTC midnight, keeping the day of the month where the
// target month has it and otherwise using its last day (Jan 31 + 1 month is
// Feb 28, or Feb 29 in a leap year), the same as Ghost Admin.
const addUTCMonths = (date, months) => {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + months;
    // day 0 of the following month is the last day of the target month
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay)));
};

// Whether the Zap asks for a complimentary tier that ends. A blank expiry and
// Forever both mean one that never does: the tier is then sent without an
// `expiry_at`, which Ghost reads as no expiry, and on an update that also
// clears an expiry the member's tier already had.
const hasCompExpiry = (inputData) =>
    Boolean(inputData.comped_expiry) && inputData.comped_expiry !== FOREVER;

// The `expiry_at` for the Zap's complimentary tier, as an ISO timestamp. Only
// for a Zap that sets an expiry - check with hasCompExpiry first.
const compExpiryAt = (z, inputData) => {
    const { comped_expiry: expiry, comped_expiry_date: date } = inputData;
    const today = startOfUTCDay(new Date());

    if (Object.hasOwn(PRESET_MONTHS, expiry)) {
        return addUTCMonths(today, PRESET_MONTHS[expiry]).toISOString();
    }

    // a mapped value can be anything, not just one of the dropdown's choices
    if (expiry !== CUSTOM) {
        throw new z.errors.HaltedError(
            `"${expiry}" is not a "Complimentary tier expiry". Use one of: ${[FOREVER, ...Object.keys(PRESET_MONTHS), CUSTOM].join(', ')}.`,
        );
    }

    // the date input is required in the editor, but a mapped date can be blank
    if (!date) {
        throw new z.errors.HaltedError(
            'Enter a "Complimentary tier expiry date", or choose a different "Complimentary tier expiry".',
        );
    }

    const expiresAt = new Date(date);

    if (Number.isNaN(expiresAt.getTime())) {
        throw new z.errors.HaltedError(
            `"${date}" is not a date, so it cannot be the "Complimentary tier expiry date".`,
        );
    }

    // Ghost's daily job would remove the tier as soon as it next runs
    if (expiresAt < today) {
        throw new z.errors.HaltedError(
            `The "Complimentary tier expiry date" ${date} is before today (UTC). Choose a date from today onwards.`,
        );
    }

    return expiresAt.toISOString();
};

export { compExpiryAt, hasCompExpiry };
