import { initAdminApi, isEnabled } from '../lib/utils.js';
import {
    customFieldInputs,
    customFieldOutputs,
    customFieldValuesFrom,
} from '../lib/custom_fields.js';
import { compExpiryAt, hasCompExpiry } from '../lib/comp_expiry.js';

const updateMember = async (z, bundle) => {
    const memberData = {
        id: bundle.inputData.id,
        name: bundle.inputData.name,
        email: bundle.inputData.email,
        note: bundle.inputData.note,
    };

    const countSpecified = 'newsletter_count' in bundle.inputData;
    if (countSpecified && bundle.inputData.newsletter_count === 'single') {
        memberData.subscribed = bundle.inputData.subscribed;
    } else if (countSpecified && bundle.inputData.newsletter_count === 'multiple') {
        // Default newsletters is definitely set to false (using !(value !== false) because booleans are sometimes stringified before being set)
        if (!(
            'newsletters_keepsame' in bundle.inputData &&
            bundle.inputData.newsletters_keepsame !== false
        )) {
            memberData.newsletters =
                'newsletters' in bundle.inputData
                    ? bundle.inputData.newsletters.map((id) => ({ id }))
                    : [];
        }
    } else {
        // Assume single newsletter for older Zaps
        memberData.subscribed = bundle.inputData.subscribed;
    }

    if (bundle.inputData.labels && bundle.inputData.labels.length > 0) {
        memberData.labels = bundle.inputData.labels;
    }

    // isEnabled keeps a stringified 'false' from removing comps by accident
    const removeComped = isEnabled(bundle.inputData.comped_remove);
    // a complimentary tier and its expiry count as one input below
    const compedTierSet = bundle.inputData.comped_tier || hasCompExpiry(bundle.inputData);

    // the three complimentary inputs are mutually exclusive - error rather
    // than guess which one was meant. `comped` counts as used when it is set
    // at all because `false` actively removes a comp via the deprecated path
    if (compedTierSet && removeComped) {
        throw new z.errors.HaltedError(
            'Use either "Complimentary tier" and "Complimentary tier expiry", or "Remove complimentary subscriptions", not both.',
        );
    }
    if ((compedTierSet || removeComped) && bundle.inputData.comped !== undefined) {
        throw new z.errors.HaltedError(
            'The deprecated "Complimentary premium plan" field cannot be combined with "Complimentary tier", "Complimentary tier expiry" or "Remove complimentary subscriptions" - leave it blank.',
        );
    }

    if (bundle.inputData.comped_tier) {
        const tier = { id: bundle.inputData.comped_tier };
        if (hasCompExpiry(bundle.inputData)) {
            tier.expiry_at = compExpiryAt(z, bundle.inputData);
        }
        memberData.tiers = [tier];
    } else if (removeComped) {
        // an empty tiers array removes all complimentary subscriptions
        memberData.tiers = [];
    } else if (bundle.inputData.comped !== undefined) {
        memberData.comped = bundle.inputData.comped;
    }

    const customFields = customFieldValuesFrom(bundle.inputData);
    if (customFields) {
        memberData.metafields = customFields;
    }

    const api = initAdminApi(z, bundle.authData);

    const queryParams = {};

    return api.members.edit(memberData, queryParams);
};

export default {
    key: 'update_member',
    noun: 'Member',

    display: {
        label: 'Update Member',
        description: 'Updates a member.',
    },

    operation: {
        inputFields: [
            {
                key: 'id',
                required: true,
                label: 'Member',
                helpText:
                    'Select the member to update, or map the Member ID from a previous step. Note this must be a Member ID, not a Label ID.',
                dynamic: 'member_created.id.name',
                search: 'member.id',
            },
            { key: 'name', required: false },
            { key: 'email', required: false },
            { key: 'note', required: false },
            {
                key: 'newsletter_count',
                label: 'Number of newsletters',
                required: true,
                choices: {
                    single: 'Single newsletter',
                    multiple: 'Multiple newsletters',
                },
                helpText: 'How many newsletters does your site have?',
                default: 'single',
                altersDynamicFields: true,
            },
            function (z, bundle) {
                if (bundle.inputData.newsletter_count === 'single') {
                    return [
                        {
                            key: 'subscribed',
                            label: 'Subscribed to newsletter',
                            type: 'boolean',
                            helpText: 'If false, member will not be subscribed to emails.',
                            required: false,
                        },
                    ];
                } else if (bundle.inputData.newsletter_count === 'multiple') {
                    return [
                        {
                            key: 'newsletters_keepsame',
                            label: 'Keep the current set of newsletters for the member',
                            type: 'boolean',
                            required: true,
                            default: true,
                            altersDynamicFields: true,
                        },
                    ];
                } else {
                    return [];
                }
            },
            function (z, bundle) {
                // Using value !== false because booleans in Zapier are occasionally strings
                if (
                    bundle.inputData.newsletter_count === 'single' ||
                    bundle.inputData.newsletters_keepsame !== false
                ) {
                    return [];
                } else {
                    return [
                        {
                            key: 'newsletters',
                            label: 'Newsletter subscriptions',
                            helpText:
                                'Subscribe member to specific newsletters. Leave blank to unsubscribe from all.',
                            required: false,
                            list: true,
                            dynamic: 'newsletter_created.id.name',
                        },
                    ];
                }
            },
            {
                key: 'labels',
                required: false,
                list: true,
                helpText: 'Provide a list of labels to attach to the member',
            },
            {
                key: 'comped_tier',
                label: 'Complimentary tier',
                required: false,
                dynamic: 'tier_created.id.name',
                helpText:
                    'Give the member a free of charge subscription to a specific paid tier. Set how long it lasts with "Complimentary tier expiry": leaving that blank makes it last forever, even if the member\'s tier had an expiry before. Cannot be combined with the other complimentary fields. On sites without a connected Stripe account the tier is attached, but the member\'s status is not recalculated until Stripe is connected.',
            },
            {
                key: 'comped_expiry',
                label: 'Complimentary tier expiry',
                required: false,
                choices: {
                    forever: 'Forever',
                    '1_month': '1 month',
                    '3_months': '3 months',
                    '6_months': '6 months',
                    '1_year': '1 year',
                    custom: 'Custom date',
                },
                helpText:
                    'How long the "Complimentary tier" lasts. Leave blank or choose Forever for one that never expires, or choose Custom date to pick the day it ends. Only used with "Complimentary tier".',
                altersDynamicFields: true,
            },
            function (z, bundle) {
                if (bundle.inputData.comped_expiry !== 'custom') {
                    return [];
                }

                return [
                    {
                        key: 'comped_expiry_date',
                        label: 'Complimentary tier expiry date',
                        type: 'datetime',
                        required: true,
                        helpText:
                            'When the complimentary tier ends. It cannot be before today, going by UTC. Ghost removes expired complimentary tiers once a day.',
                    },
                ];
            },
            {
                key: 'comped_remove',
                label: 'Remove complimentary subscriptions',
                type: 'boolean',
                helpText:
                    'If enabled, all complimentary subscriptions are removed from the member. Cannot be combined with the other complimentary fields. On sites without a connected Stripe account the tiers are detached, but the member keeps a comped status until Stripe is connected.',
            },
            {
                key: 'comped',
                label: 'Complimentary premium plan',
                type: 'boolean',
                helpText:
                    'Deprecated - use "Complimentary tier" or "Remove complimentary subscriptions" instead. If enabled, member will be placed onto a free of charge premium subscription to the default tier; if disabled, an existing one is removed. Requires a connected Stripe account.',
            },
            customFieldInputs,
        ],

        perform: updateMember,

        outputFields: [customFieldOutputs],

        sample: {
            id: '5c9c9c8d51b5bf974afad2a4',
            uuid: '0f5b95a5-a08b-4e29-b0a0-8dcbc4b7e83f',
            email: 'test@example.com',
            name: 'Test Member',
            note: 'Just a sample member record.',
            subscribed: true,
            status: 'free',
            comped: false,
            avatar_image:
                'https://www.gravatar.com/avatar/00000000000000000000000000000000?s=250&r=g&d=blank',
            labels: [
                {
                    id: '5f212d395422021ebc4b7043',
                    name: 'Zapier',
                    slug: 'zapier',
                    created_at: '2019-03-28T10:06:05.862Z',
                    updated_at: '2019-03-28T10:06:05.862Z',
                },
            ],
            newsletters: [
                {
                    id: '62e12664bbd0f0cb56f6f7d1',
                    name: 'Sample Newsletter',
                    description: null,
                    status: 'active',
                },
            ],
            created_at: '2019-03-28T10:06:05.862Z',
            updated_at: '2019-03-28T10:06:05.862Z',
        },
    },
};
