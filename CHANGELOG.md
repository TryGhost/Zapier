## Unreleased

New:

* (New) Complimentary tier expiry. Create Member and Update Member have a
  "Complimentary tier expiry" next to "Complimentary tier": Forever, 1 month,
  3 months, 6 months, 1 year, or Custom date, which asks for the day it ends.
  A preset ends at the start of the UTC day that many months away, as in
  Ghost Admin. Leave it blank for a tier that never expires. On Update
  Member, setting a tier with a blank expiry or Forever removes any expiry
  the member's tier had. A custom date before today (in UTC) stops the Zap,
  and so does combining an expiry other than Forever with "Remove
  complimentary subscriptions" or the deprecated "Complimentary premium
  plan".

## 3.3.0

New:

* (New) Phone custom fields. Create Member and Update Member have an input
  for each phone custom field on your site, and Find a Member, Member Created
  and Member Updated return the number. Enter a number with its country code,
  like +44 20 7946 0000. Ghost rejects a number without a country code, and
  the Zap stops with Ghost's error message. Ghost saves numbers in E.164
  format, so +44 20 7946 0000 comes back as +442079460000.

## 3.1.0

New:

* (New) Member custom fields. Create Member and Update Member offer an input
  for each custom field your site defines, and Find a Member, Member Created
  and Member Updated return each member's values under the field names you
  chose. An address is entered part by part, with its country picked from a
  list. A list field is picked from its own options. One that takes a single
  answer says so, and a Zap that picks more than one stops with Ghost's
  message. Its answers come back as a list. A blank input leaves the
  member's current value alone. Member Updated also returns what an edit
  replaced, labelled "(before)". Refresh fields in the Zap editor to see a
  field you have just added in Ghost.

## 3.0.0

Breaking changes:

* (Breaking) Requires Ghost 6.0 or later to connect. Zaps created on earlier
  integration versions keep working against older Ghost sites; maintenance
  releases for those users ship from the `2.x` branch.
* (Breaking) Removed the deprecated "subscriber" triggers, search, and actions
  (Create/Delete Subscriber, Subscriber Created/Deleted). The underlying API
  was removed in Ghost 3.0 — these operations were hidden and only ever
  returned an error.
* (Breaking) The integration now runs on Zapier's Node 22 runtime via
  zapier-platform-core 19 (previously Node 14 / core 12).
* (Breaking) All requests target the unversioned Admin API
  (`/ghost/api/admin/`) with an `Accept-Version: v6.0` header instead of the
  legacy `/v2/`/`/v3/` paths.

New:

* (New) Comp members into a specific tier: "Complimentary tier" dropdown on
  Create Member and Update Member (sends `tiers`), plus a "Remove
  complimentary subscription" option on Update Member. The legacy
  "Complimentary premium plan" boolean keeps working (default tier only).
* (New) Clearer Member field help on Update Member and realistic Ghost 6
  sample data (including `status` and `newsletters`) for member operations.

Fixes:

* (Fix) Tag Created trigger read the wrong webhook payload key and returned
  no tag data when fired.
* (Fix) Member and Author searches detect "not found" by response status
  instead of error-message text, so empty search results are returned
  reliably on current Ghost versions.

## 2.6.3

* Add `uuid` to Member Updated trigger

## 2.6.2

* Add `status` property to Member Updated trigger
* Fix Member Search action to return correct results when no member is found

## 2.6.0

* (New) Allow multiple newsletters to be added to members

## 2.5.2

* (Fix) Correct help text for the "subscribed" boolean for members

## 2.5.1

* (New) User-Agent headers sent to connected Ghost instance
## 2.5.0

* (New) Accept-Version headers sent to connected Ghost instance

## 2.4.2

* (Fix) Hide deprecated "subscriber" triggers & actions

## 2.4.1

* (Fix) Fixed handling of `send_email` flag on member creation

## 2.4.0

* (New) Added "Post scheduled" trigger
* (New) Added "Member" search
* (New) Added "Update member" create action
* (New) Updated "Create Member" action to allow "subscribed", "comped", and "note" fields
* (New) Updated "important" triggers by adding "member_create" and "page_published"
* (New) Updated "Member Updated" trigger fields with "labels", "subscribed", and "comped" fields

## 2.3.1

* (Fix) Fixed authentication test showing success when API key is incorrect

## 2.3.0

* (New) Updated "Create Member" action to allow labels (needs >= Ghost 3.6)

## 2.2.1

* (Fix) Fixed "Validation failed for 'members[0]'" error when creating member

## 2.2.0

* (New) Added "Member updated" trigger
* (New) Added "Member deleted" trigger

## 2.1.4

* (Fix) Fixed "ResourceNotFound" error when using the "Create member" action

## 2.1.3

* (Fix) Fixed "GhostAdminAPI Config Invalid" error showing when setting up a "Member created" trigger

## 2.1.2

* (Fix) Fixed "Resource not found" error showing when setting up a "Member created" trigger

## 2.1.1

* (Fix) Fixed invalid version error when connecting a Ghost 3.0 site

## 2.1.0

* (New) Added a "Create Member" action
* (New) Added a "Member Created" trigger
* (Deprecated) Subscribers-related functionality is deprecated, it will cease to function when used with Ghost 3.0 or later

## 2.0.1

* (Fix) Fixed `html` and `plaintext` not being present when fetching sample data for "post/page published" triggers

## 2.0.0

* (Breaking) Switched to Ghost's v2 Admin API and API Key Authentication (minimum compatible Ghost version is 2.19.0)
* (New) Added a "Create Post" action
* (New) "New Story" trigger has been split into "Post Published"/"Page Published" and is now instant
* (New) Added an "Author Created" trigger
* (New) Added a "Tag Created" trigger
* (New) Added a "Find an Author" search

## 1.0.5

* (Fix) Added Ghost 2.x to supported Ghost versions

## 1.0.4

* (Fix) Fixed authentication failing when refresh token expires

## 1.0.3

* Initial public release
