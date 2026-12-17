import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import nock from 'nock';

import zapier from 'zapier-platform-core';

// Use this to make test calls into your app:
import App from '../../index';
const appTester = zapier.createAppTester(App);

describe('Creates', function () {
    describe('Update Member', function () {
        let apiMock, authData;

        beforeEach(function () {
            apiMock = nock('http://zapier-test.ghost.io', {
                reqheaders: {
                    'User-Agent': new RegExp(`Zapier/${App.version} GhostAdminSDK/\\d+.\\d+.\\d+`),
                },
            });
            authData = {
                adminApiUrl: 'http://zapier-test.ghost.io',
                adminApiKey:
                    '5c3e1182e79eace7f58c9c3b:7202e874ccae6f1ee6688bb700f356b672fb078d8465860852652037f7c7459ddbd2f2a6e9aa05a40b499ae20027d9f9ba2e5004aa9ab6510b90a5dac674cbc1',
            };
        });

        afterEach(function () {
            nock.cleanAll();
        });

        it('updates a member', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        name: 'Test Member',
                        email: 'test@example.com',
                        send_email: 'no',
                        email_type: 'signup',
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
                        },
                    ],
                })
                .reply(200, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
                expect(member.email).toBe('test@example.com');
            });
        });

        it('updates a member subscribed to a single newsletter', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        name: 'Test Member',
                        newsletter_count: 'single',
                        subscribed: true,
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            name: 'Test Member',
                            subscribed: true,
                        },
                    ],
                })
                .reply(200, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            subscribed: true,
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.subscribed).toBe(true);
            });
        });

        it('has a friendly, halting validation error', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        email: 'not_valid',
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            email: 'not_valid',
                        },
                    ],
                })
                .reply(422, {
                    errors: [
                        {
                            message: 'Validation error, cannot save subscriber.',
                            context: 'Validation (isEmail) failed for email',
                            type: 'ValidationError',
                            details: null,
                            property: null,
                            help: null,
                            code: null,
                            id: '2749ebe0-5145-11e9-9864-f79cf99013d0',
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then(
                () => {
                    expect.unreachable('expected the call to be rejected');
                },
                (err) => {
                    expect(err.name).toEqual('HaltedError');
                    expect(err.message).toMatch(/Validation \(isEmail\) failed for email/);
                },
            );
        });

        it('handles 500 errors with JSON error body', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        name: 'Test Member',
                        email: 'test@example.com',
                    },
                },
            );

            apiMock.put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/').reply(500, {
                errors: [
                    {
                        message: 'Authorization failed',
                        context:
                            'Unable to determine the authenticated user or integration. Check that cookies are being passed through if using session authentication.',
                        type: 'NoPermissionError',
                        details: null,
                        property: null,
                        help: null,
                        code: null,
                        id: '34950f70-5148-11e9-9864-f79cf99013d0',
                    },
                ],
            });

            return appTester(App.creates.update_member.operation.perform, bundle).then(
                () => {
                    expect.unreachable('expected the call to be rejected');
                },
                (err) => {
                    expect(err.name).toEqual('RequestError');
                    expect(err.message).toMatch(/Authorization failed/);
                },
            );
        });

        it('updates member label', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        labels: ['Zapier'],
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            labels: ['Zapier'],
                        },
                    ],
                })
                .reply(200, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            labels: [
                                {
                                    id: '5e425659230484605f002c57',
                                    name: 'Zapier',
                                    created_at: '2020-02-11T07:23:05.520Z',
                                    updated_at: '2020-02-11T07:23:05.520Z',
                                    slug: 'zapier',
                                },
                            ],
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
                expect(member.email).toBe('test@example.com');
                expect(member.labels).toHaveLength(1);
            });
        });

        it('updates member comped flag', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        comped: true,
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            comped: true,
                        },
                    ],
                })
                .reply(201, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            comped: true,
                            labels: [],
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
                expect(member.email).toBe('test@example.com');
                expect(member.comped).toBe(true);
            });
        });

        it('updates a member with a complimentary tier', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        comped_tier: '6220aa04dd8021001c50e6e2',
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            tiers: [{ id: '6220aa04dd8021001c50e6e2' }],
                        },
                    ],
                })
                .reply(200, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            status: 'comped',
                            comped: true,
                            labels: [],
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.status).toBe('comped');
            });
        });

        it('removes complimentary subscriptions with an empty tiers array', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        comped_remove: true,
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            tiers: [],
                        },
                    ],
                })
                .reply(200, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            status: 'free',
                            comped: false,
                            labels: [],
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.status).toBe('free');
            });
        });

        it('removes complimentary subscriptions when the remove flag arrives stringified', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        // Zapier boolean inputs occasionally arrive stringified
                        comped_remove: 'true',
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            tiers: [],
                        },
                    ],
                })
                .reply(200, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            status: 'free',
                            comped: false,
                            labels: [],
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.status).toBe('free');
            });
        });

        it('ignores a stringified false remove flag next to a complimentary tier', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        comped_tier: '6220aa04dd8021001c50e6e2',
                        // a stringified 'false' must neither remove comps nor
                        // trip the mutual-exclusion error
                        comped_remove: 'false',
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            tiers: [{ id: '6220aa04dd8021001c50e6e2' }],
                        },
                    ],
                })
                .reply(200, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            status: 'comped',
                            comped: true,
                            labels: [],
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.status).toBe('comped');
            });
        });

        it('rejects combining a complimentary tier with the remove flag', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        comped_tier: '6220aa04dd8021001c50e6e2',
                        comped_remove: true,
                    },
                },
            );

            return appTester(App.creates.update_member.operation.perform, bundle).then(
                () => {
                    expect.unreachable('expected the call to be rejected');
                },
                (err) => {
                    expect(err.name).toEqual('HaltedError');
                    expect(err.message).toMatch(/not both/);
                },
            );
        });

        it('rejects combining the deprecated comped flag with a complimentary tier', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        comped: true,
                        comped_tier: '6220aa04dd8021001c50e6e2',
                    },
                },
            );

            return appTester(App.creates.update_member.operation.perform, bundle).then(
                () => {
                    expect.unreachable('expected the call to be rejected');
                },
                (err) => {
                    expect(err.name).toEqual('HaltedError');
                    expect(err.message).toMatch(/leave it blank/);
                },
            );
        });

        it('rejects combining the deprecated comped flag with the remove flag', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        // even an agreeing value is rejected - one mechanism at a time
                        comped: false,
                        comped_remove: true,
                    },
                },
            );

            return appTester(App.creates.update_member.operation.perform, bundle).then(
                () => {
                    expect.unreachable('expected the call to be rejected');
                },
                (err) => {
                    expect(err.name).toEqual('HaltedError');
                    expect(err.message).toMatch(/leave it blank/);
                },
            );
        });

        describe('complimentary tier expiry', function () {
            const MEMBER_ID = '5c9c9c8d51b5bf974afad2a4';
            const TIER_ID = '6220aa04dd8021001c50e6e2';
            const updatedMember = {
                id: MEMBER_ID,
                name: 'Test Member',
                email: 'test@example.com',
                status: 'comped',
                labels: [],
                created_at: '2019-10-03T11:54:10.123Z',
                updated_at: '2019-10-03T11:54:10.123Z',
            };

            const perform = (inputData) =>
                appTester(App.creates.update_member.operation.perform, {
                    authData,
                    inputData: { id: MEMBER_ID, ...inputData },
                });

            const expectEdit = (member) =>
                apiMock
                    .put(`/ghost/api/admin/members/${MEMBER_ID}/`, { members: [member] })
                    .reply(200, { members: [updatedMember] });

            beforeEach(function () {
                // only Date is faked so nock keeps working
                vi.useFakeTimers({ toFake: ['Date'] });
                vi.setSystemTime(new Date('2026-12-09T15:30:00.000Z'));
            });

            afterEach(function () {
                vi.useRealTimers();
            });

            it.each([
                [{ comped_expiry: '6_months' }, '2027-06-09T00:00:00.000Z'],
                [
                    { comped_expiry: 'custom', comped_expiry_date: '2027-03-01' },
                    '2027-03-01T00:00:00.000Z',
                ],
            ])('sets an expiring complimentary tier (%j)', async function (expiryInput, expiry_at) {
                expectEdit({ tiers: [{ id: TIER_ID, expiry_at }] });

                const member = await perform({ comped_tier: TIER_ID, ...expiryInput });

                expect(apiMock.isDone()).toBe(true);
                expect(member.status).toBe('comped');
            });

            it('sends the tier without expiry_at for Forever, which clears an old expiry', async function () {
                expectEdit({ tiers: [{ id: TIER_ID }] });

                // a custom date left over from an earlier edit is ignored
                await perform({
                    comped_tier: TIER_ID,
                    comped_expiry: 'forever',
                    comped_expiry_date: '2027-03-01',
                });

                expect(apiMock.isDone()).toBe(true);
            });

            it('ignores an expiry when no complimentary tier is set', async function () {
                expectEdit({ name: 'Renamed' });

                await perform({ name: 'Renamed', comped_expiry: '1_year' });

                expect(apiMock.isDone()).toBe(true);
            });

            it('rejects combining an expiry with the remove flag', async function () {
                await expect(
                    perform({ comped_expiry: '1_month', comped_remove: true }),
                ).rejects.toMatchObject({
                    name: 'HaltedError',
                    message: expect.stringMatching(/not both/),
                });
            });

            it('rejects combining an expiry with the deprecated comped flag', async function () {
                await expect(
                    perform({ comped_expiry: '1_month', comped: false }),
                ).rejects.toMatchObject({
                    name: 'HaltedError',
                    message: expect.stringMatching(/leave it blank/),
                });
            });
        });

        it('updates a member subscribed to multiple newsletters', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        name: 'Test Member',
                        newsletter_count: 'multiple',
                        newsletters_keepsame: false,
                        newsletters: ['one', 'two'],
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            name: 'Test Member',
                            newsletters: [
                                {
                                    id: 'one',
                                },
                                {
                                    id: 'two',
                                },
                            ],
                        },
                    ],
                })
                .reply(200, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                            newsletters: [
                                {
                                    id: 'one',
                                },
                                {
                                    id: 'two',
                                },
                            ],
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.newsletters.length).toBe(2);
            });
        });

        it('unsubscribes a member from all newsletters when none are selected', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        newsletter_count: 'multiple',
                        newsletters_keepsame: false,
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            newsletters: [],
                        },
                    ],
                })
                .reply(200, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                            newsletters: [],
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.newsletters.length).toBe(0);
            });
        });

        it('keeps existing newsletters when keepsame flag is set', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        id: '5c9c9c8d51b5bf974afad2a4',
                        name: 'Test Member',
                        newsletter_count: 'multiple',
                        newsletters_keepsame: true,
                        newsletters: ['one', 'two'],
                    },
                },
            );

            apiMock
                .put('/ghost/api/admin/members/5c9c9c8d51b5bf974afad2a4/', {
                    members: [
                        {
                            name: 'Test Member',
                        },
                    ],
                })
                .reply(200, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.update_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
            });
        });

        describe('dynamic input fields', function () {
            // indexes of the dynamic field functions within operation.inputFields
            const SUBSCRIPTION_FIELD = 5;
            const NEWSLETTERS_FIELD = 6;
            const EXPIRY_DATE_FIELD = 10;

            it('shows the subscribed field for a single newsletter', function () {
                let bundle = Object.assign(
                    {},
                    { authData },
                    {
                        inputData: {
                            newsletter_count: 'single',
                        },
                    },
                );

                return appTester(
                    App.creates.update_member.operation.inputFields[SUBSCRIPTION_FIELD],
                    bundle,
                ).then(([field]) => {
                    expect(field.key).toEqual('subscribed');
                    expect(field.type).toEqual('boolean');
                });
            });

            it('shows the keepsame field for multiple newsletters', function () {
                let bundle = Object.assign(
                    {},
                    { authData },
                    {
                        inputData: {
                            newsletter_count: 'multiple',
                        },
                    },
                );

                return appTester(
                    App.creates.update_member.operation.inputFields[SUBSCRIPTION_FIELD],
                    bundle,
                ).then(([field]) => {
                    expect(field.key).toEqual('newsletters_keepsame');
                    expect(field.required).toEqual(true);
                });
            });

            it('shows no subscription field before a newsletter count is chosen', function () {
                let bundle = Object.assign(
                    {},
                    { authData },
                    {
                        inputData: {},
                    },
                );

                return appTester(
                    App.creates.update_member.operation.inputFields[SUBSCRIPTION_FIELD],
                    bundle,
                ).then((fields) => {
                    expect(fields.length).toEqual(0);
                });
            });

            it('shows the newsletters field when keepsame is disabled', function () {
                let bundle = Object.assign(
                    {},
                    { authData },
                    {
                        inputData: {
                            newsletter_count: 'multiple',
                            newsletters_keepsame: false,
                        },
                    },
                );

                return appTester(
                    App.creates.update_member.operation.inputFields[NEWSLETTERS_FIELD],
                    bundle,
                ).then(([field]) => {
                    expect(field.key).toEqual('newsletters');
                    expect(field.list).toEqual(true);
                });
            });

            it('hides the newsletters field for a single newsletter', function () {
                let bundle = Object.assign(
                    {},
                    { authData },
                    {
                        inputData: {
                            newsletter_count: 'single',
                        },
                    },
                );

                return appTester(
                    App.creates.update_member.operation.inputFields[NEWSLETTERS_FIELD],
                    bundle,
                ).then((fields) => {
                    expect(fields.length).toEqual(0);
                });
            });

            it('offers forever, the expiry presets, and a custom date', function () {
                const expiryField = App.creates.update_member.operation.inputFields.find(
                    (field) => field.key === 'comped_expiry',
                );

                // the keys must stay in step with app/lib/comp_expiry.js
                expect(Object.keys(expiryField.choices)).toEqual([
                    'forever',
                    '1_month',
                    '3_months',
                    '6_months',
                    '1_year',
                    'custom',
                ]);
            });

            it('shows a required expiry date field for a custom expiry', function () {
                return appTester(
                    App.creates.update_member.operation.inputFields[EXPIRY_DATE_FIELD],
                    {
                        authData,
                        inputData: { comped_expiry: 'custom' },
                    },
                ).then(([field]) => {
                    expect(field.key).toEqual('comped_expiry_date');
                    expect(field.type).toEqual('datetime');
                    expect(field.required).toEqual(true);
                });
            });

            it.each([[undefined], ['forever'], ['1_year']])(
                'hides the expiry date field for %j',
                function (comped_expiry) {
                    return appTester(
                        App.creates.update_member.operation.inputFields[EXPIRY_DATE_FIELD],
                        {
                            authData,
                            inputData: { comped_expiry },
                        },
                    ).then((fields) => {
                        expect(fields.length).toEqual(0);
                    });
                },
            );
        });
    });
});
