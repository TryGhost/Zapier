import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import nock from 'nock';

import zapier from 'zapier-platform-core';

// Use this to make test calls into your app:
import App from '../../index';
const appTester = zapier.createAppTester(App);

describe('Creates', function () {
    describe('Create Member', function () {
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

        it('creates a member with defaults', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        email: 'test@example.com',
                        send_email: undefined,
                    },
                },
            );

            // TODO: check on the status of https://github.com/zapier/zapier-platform/issues/73
            //       and stop using preventative code introduced with current changeset
            const expectedQueryString = 'send_email=true';
            const mockedUrl = `/ghost/api/admin/members/?${expectedQueryString}`;

            apiMock
                .post(mockedUrl, {
                    members: [
                        {
                            email: 'test@example.com',
                        },
                    ],
                })
                .reply(201, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            email: 'test@example.com',
                        },
                    ],
                });

            return appTester(App.creates.create_member.operation.perform, bundle).then(() => {
                expect(apiMock.isDone()).toBe(true);
            });
        });

        it('creates a member and sends a signup confirmation email', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        name: 'Test Member',
                        email: 'test@example.com',
                        send_email: true,
                        email_type: 'signup',
                        subscribed: false,
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=true&email_type=signup', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
                            subscribed: false,
                        },
                    ],
                })
                .reply(201, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            subscribed: false,
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.create_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
                expect(member.email).toBe('test@example.com');
                expect(member.subscribed).toBe(false);
            });
        });

        it('creates a member and does not send an email', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        name: 'Test Member',
                        email: 'test@example.com',
                        subscribed: false,
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=true', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
                            subscribed: false,
                        },
                    ],
                })
                .reply(201, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            subscribed: false,
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                        },
                    ],
                });

            return appTester(App.creates.create_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
                expect(member.email).toBe('test@example.com');
                expect(member.subscribed).toBe(false);
            });
        });

        it('creates a member subscribed to a single newsletter', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        name: 'Test Member',
                        email: 'test@example.com',
                        newsletter_count: 'single',
                        subscribed: true,
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=true', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
                            subscribed: true,
                        },
                    ],
                })
                .reply(201, {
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

            return appTester(App.creates.create_member.operation.perform, bundle).then((member) => {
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
                        name: 'Test Member',
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=true', {
                    members: [
                        {
                            name: 'Test Member',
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

            return appTester(App.creates.create_member.operation.perform, bundle).then(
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
                        name: 'Test Member',
                        email: 'test@example.com',
                    },
                },
            );

            apiMock.post('/ghost/api/admin/members/?send_email=true').reply(500, {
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

            return appTester(App.creates.create_member.operation.perform, bundle).then(
                () => {
                    expect.unreachable('expected the call to be rejected');
                },
                (err) => {
                    expect(err.name).toEqual('RequestError');
                    expect(err.message).toMatch(/Authorization failed/);
                },
            );
        });

        it('creates a member with label', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        name: 'Test Member',
                        email: 'test@example.com',
                        labels: ['Zapier'],
                        send_email: false,
                        email_type: 'signup',
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=false&email_type=signup', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
                            labels: ['Zapier'],
                        },
                    ],
                })
                .reply(201, {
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

            return appTester(App.creates.create_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
                expect(member.email).toBe('test@example.com');
                expect(member.labels).toHaveLength(1);
            });
        });

        it('creates a member with comped flag', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        name: 'Test Member',
                        email: 'test@example.com',
                        comped: true,
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=true', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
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

            return appTester(App.creates.create_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
                expect(member.email).toBe('test@example.com');
                expect(member.comped).toBe(true);
            });
        });

        it('creates a member with a complimentary tier', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        name: 'Test Member',
                        email: 'test@example.com',
                        comped_tier: '6220aa04dd8021001c50e6e2',
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=true', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
                            tiers: [{ id: '6220aa04dd8021001c50e6e2' }],
                        },
                    ],
                })
                .reply(201, {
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

            return appTester(App.creates.create_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.status).toBe('comped');
            });
        });

        it.each([
            ['boolean', false],
            // Zapier boolean inputs occasionally arrive stringified - a
            // 'false' string must not count as using the deprecated mechanism
            ['stringified', 'false'],
        ])(
            'allows a complimentary tier alongside an unchecked %s comped flag',
            function (_, comped) {
                // comped: false is a no-op on create, so it does not count as
                // using the deprecated mechanism - only a true comped conflicts
                let bundle = Object.assign(
                    {},
                    { authData },
                    {
                        inputData: {
                            name: 'Test Member',
                            email: 'test@example.com',
                            comped,
                            comped_tier: '6220aa04dd8021001c50e6e2',
                        },
                    },
                );

                apiMock
                    .post('/ghost/api/admin/members/?send_email=true', {
                        members: [
                            {
                                name: 'Test Member',
                                email: 'test@example.com',
                                tiers: [{ id: '6220aa04dd8021001c50e6e2' }],
                            },
                        ],
                    })
                    .reply(201, {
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

                return appTester(App.creates.create_member.operation.perform, bundle).then(
                    (member) => {
                        expect(apiMock.isDone()).toBe(true);

                        expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                        expect(member.status).toBe('comped');
                    },
                );
            },
        );

        it('rejects combining a complimentary tier with the deprecated comped flag', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        email: 'test@example.com',
                        comped: true,
                        comped_tier: '6220aa04dd8021001c50e6e2',
                    },
                },
            );

            return appTester(App.creates.create_member.operation.perform, bundle).then(
                () => {
                    expect.unreachable('expected the call to be rejected');
                },
                (err) => {
                    expect(err.name).toEqual('HaltedError');
                    expect(err.message).toMatch(/not both/);
                },
            );
        });

        describe('complimentary tier expiry', function () {
            const TIER_ID = '6220aa04dd8021001c50e6e2';
            const createdMember = {
                id: '5c9c9c8d51b5bf974afad2a4',
                name: 'Test Member',
                email: 'test@example.com',
                status: 'comped',
                labels: [],
                created_at: '2019-10-03T11:54:10.123Z',
                updated_at: '2019-10-03T11:54:10.123Z',
            };

            const perform = (inputData) =>
                appTester(App.creates.create_member.operation.perform, {
                    authData,
                    inputData: { name: 'Test Member', email: 'test@example.com', ...inputData },
                });

            beforeEach(function () {
                // only Date is faked so nock keeps working
                vi.useFakeTimers({ toFake: ['Date'] });
                vi.setSystemTime(new Date('2026-12-09T15:30:00.000Z'));
            });

            afterEach(function () {
                vi.useRealTimers();
            });

            it.each([
                [{ comped_expiry: '1_year' }, '2027-12-09T00:00:00.000Z'],
                [
                    { comped_expiry: 'custom', comped_expiry_date: '2027-03-01T00:00:00-08:00' },
                    '2027-03-01T08:00:00.000Z',
                ],
            ])(
                'creates a member with an expiring complimentary tier (%j)',
                async function (expiryInput, expiry_at) {
                    apiMock
                        .post('/ghost/api/admin/members/?send_email=true', {
                            members: [
                                {
                                    name: 'Test Member',
                                    email: 'test@example.com',
                                    tiers: [{ id: TIER_ID, expiry_at }],
                                },
                            ],
                        })
                        .reply(201, { members: [createdMember] });

                    const member = await perform({ comped_tier: TIER_ID, ...expiryInput });

                    expect(apiMock.isDone()).toBe(true);
                    expect(member.status).toBe('comped');
                },
            );

            it('ignores an expiry when no complimentary tier is set', async function () {
                apiMock
                    .post('/ghost/api/admin/members/?send_email=true', {
                        members: [{ name: 'Test Member', email: 'test@example.com' }],
                    })
                    .reply(201, { members: [{ ...createdMember, status: 'free' }] });

                const member = await perform({ comped_expiry: '1_year' });

                expect(apiMock.isDone()).toBe(true);
                expect(member.status).toBe('free');
            });

            it('rejects combining an expiry with the deprecated comped flag', async function () {
                await expect(
                    perform({ comped_expiry: '1_month', comped: true }),
                ).rejects.toMatchObject({
                    name: 'HaltedError',
                    message: expect.stringMatching(/not both/),
                });
            });

            it('halts on a past custom date without calling Ghost', async function () {
                await expect(
                    perform({
                        comped_tier: TIER_ID,
                        comped_expiry: 'custom',
                        comped_expiry_date: '2026-01-01',
                    }),
                ).rejects.toMatchObject({
                    name: 'HaltedError',
                    message: expect.stringMatching(/is before today \(UTC\)/),
                });
            });
        });

        it('creates a member subscribed to multiple newsletters', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        name: 'Test Member',
                        email: 'test@example.com',
                        newsletter_count: 'multiple',
                        newsletters: ['one', 'two'],
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=true', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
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
                .reply(201, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            subscribed: true,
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

            return appTester(App.creates.create_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
                expect(member.email).toBe('test@example.com');
                expect(member.subscribed).toBe(true);
                expect(member.newsletters.length).toBe(2);
            });
        });

        it('creates a member unsubscribed from all newsletters when none are selected', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        name: 'Test Member',
                        email: 'test@example.com',
                        newsletter_count: 'multiple',
                        newsletters_default: false,
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=true', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
                            newsletters: [],
                        },
                    ],
                })
                .reply(201, {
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

            return appTester(App.creates.create_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.newsletters.length).toBe(0);
            });
        });

        it('creates a member with default newsletters when the default flag is set', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        name: 'Test Member',
                        email: 'test@example.com',
                        newsletter_count: 'multiple',
                        newsletters_default: true,
                        newsletters: ['one', 'two'],
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=true', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
                        },
                    ],
                })
                .reply(201, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            created_at: '2019-10-03T11:54:10.123Z',
                            updated_at: '2019-10-03T11:54:10.123Z',
                            newsletters: [
                                {
                                    id: 'default',
                                },
                            ],
                        },
                    ],
                });

            return appTester(App.creates.create_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
            });
        });

        it('creates a member subscribed ignoring unused input data', function () {
            let bundle = Object.assign(
                {},
                { authData },
                {
                    inputData: {
                        name: 'Test Member',
                        email: 'test@example.com',
                        newsletter_count: 'multiple',
                        subscribed: false,
                        newsletters_default: false,
                        newsletters: ['one', 'two'],
                    },
                },
            );

            apiMock
                .post('/ghost/api/admin/members/?send_email=true', {
                    members: [
                        {
                            name: 'Test Member',
                            email: 'test@example.com',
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
                .reply(201, {
                    members: [
                        {
                            id: '5c9c9c8d51b5bf974afad2a4',
                            name: 'Test Member',
                            email: 'test@example.com',
                            subscribed: true,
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

            return appTester(App.creates.create_member.operation.perform, bundle).then((member) => {
                expect(apiMock.isDone()).toBe(true);

                expect(member.id).toBe('5c9c9c8d51b5bf974afad2a4');
                expect(member.name).toBe('Test Member');
                expect(member.email).toBe('test@example.com');
                expect(member.subscribed).toBe(true);
                expect(member.newsletters.length).toBe(2);
            });
        });

        describe('dynamic input fields', function () {
            // indexes of the dynamic field functions within operation.inputFields
            const SUBSCRIPTION_FIELD = 4;
            const NEWSLETTERS_FIELD = 5;
            const EXPIRY_DATE_FIELD = 11;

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
                    App.creates.create_member.operation.inputFields[SUBSCRIPTION_FIELD],
                    bundle,
                ).then(([field]) => {
                    expect(field.key).toEqual('subscribed');
                    expect(field.type).toEqual('boolean');
                });
            });

            it('shows the default newsletters field for multiple newsletters', function () {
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
                    App.creates.create_member.operation.inputFields[SUBSCRIPTION_FIELD],
                    bundle,
                ).then(([field]) => {
                    expect(field.key).toEqual('newsletters_default');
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
                    App.creates.create_member.operation.inputFields[SUBSCRIPTION_FIELD],
                    bundle,
                ).then((fields) => {
                    expect(fields.length).toEqual(0);
                });
            });

            it('shows the newsletters field when default newsletters are disabled', function () {
                let bundle = Object.assign(
                    {},
                    { authData },
                    {
                        inputData: {
                            newsletter_count: 'multiple',
                            newsletters_default: false,
                        },
                    },
                );

                return appTester(
                    App.creates.create_member.operation.inputFields[NEWSLETTERS_FIELD],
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
                    App.creates.create_member.operation.inputFields[NEWSLETTERS_FIELD],
                    bundle,
                ).then((fields) => {
                    expect(fields.length).toEqual(0);
                });
            });

            it('offers forever, the expiry presets, and a custom date', function () {
                const expiryField = App.creates.create_member.operation.inputFields.find(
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
                    App.creates.create_member.operation.inputFields[EXPIRY_DATE_FIELD],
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
                        App.creates.create_member.operation.inputFields[EXPIRY_DATE_FIELD],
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
