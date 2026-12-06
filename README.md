# Bases Manual Order

Put your writing queue, reading list or project notes in the order you want. Bases Manual Order adds a view to Bases with a table layout and a compact list layout. Drag a row handle or press a move button. The result is saved as a number in the note's properties.

<img src="https://raw.githubusercontent.com/theluckystrike/bases-manual-order/HEAD/docs/table.png" alt="Writing queue grouped by status with numeric ranks" width="720">

The free tier includes both layouts, every row, grouping, drag handles and move buttons using `manual_order`. Pro adds custom rank properties for separate orders in different views. It costs $29 once or $9 a month. [Get Pro for $29 once](https://github.com/sponsors/theluckystrike/sponsorships?tier_id=690565&frequency=one-time&metadata_source=bases-manual-order), or choose the [$9 a month plan](https://github.com/sponsors/theluckystrike/sponsorships?tier_id=690564&frequency=recurring&metadata_source=bases-manual-order).

A queue often needs a judgment that a date or title cannot express. Numeric ranks keep your choices available to other Bases views.

## 30-second workflow quickstart

1. Enable Bases and Bases Manual Order in Obsidian Settings, then open any `.base` file showing your Markdown notes.
2. Add a new view and pick Manual order as the view type, choosing Table or List layout in the view options.
3. Drag any row handle or press the up and down move buttons to reorder notes, saving numeric ranks straight to each note's `manual_order` property.

## Features

### Drag rows in a table

<img src="https://raw.githubusercontent.com/theluckystrike/bases-manual-order/HEAD/docs/ordering.gif" alt="Drag a chapter before a research note and see its rank change" width="720">

Choose Manual order from the Bases view menu. The table shows note links and the properties selected through the Bases toolbar. Each row has a drag handle. Drop that handle onto another row to place the source immediately before the target. The up and down buttons move one position at a time, and Alt+Up or Alt+Down step a focused row from the keyboard. Press Alt+Home or Alt+End on a focused row to jump it straight to the top or bottom of its group in a single update.

The view follows your base filters and groups. Rows move within their current group. Dropping onto another group has no effect, so arranging a queue cannot accidentally change a status or project value. Open a note by selecting its name. Hold Ctrl or Cmd while selecting the link to open another pane.

### A compact list and move buttons

<img src="https://raw.githubusercontent.com/theluckystrike/bases-manual-order/HEAD/docs/list.png" alt="Compact list layout with up and down controls for each note" width="720">

Set Layout to List in the view options when you only need titles. It uses the same saved ranks as the table. Switch between layouts without creating another set of order values. Both layouts have buttons with labels that include the note name, so keyboard users can Tab to a button and activate it with Enter or Space.

Use these buttons on a touch screen as well. They provide the complete ordering operation without a desktop drag gesture. The first up button and last down button are disabled.

### Ranks that stay in your notes

<img src="https://raw.githubusercontent.com/theluckystrike/bases-manual-order/HEAD/docs/ordering.gif" alt="A chapter moves above a research note and receives a numeric rank" width="720">

An ordinary move changes one note. For example, placing a note between ranks 1024 and 2048 gives it rank 1536. New unranked notes receive numbers after the current maximum before the move is planned. Existing ranked notes keep their values unless equal ranks or exhausted numeric gaps require a rebalance. A move that writes more than ten notes requires confirmation and shows the count. Obsidian re-serializes frontmatter, so YAML comments and formatting can change. Note bodies remain intact.

Missing ranks appear after numbered rows. Equal ranks have a stable order based on full file path. Text, lists and other nonnumeric values in the rank field stop a move with an explanation. The plugin does not silently replace those values. Repair the property or choose another numeric field before trying again.

### Separate orders with Pro

<img src="https://raw.githubusercontent.com/theluckystrike/bases-manual-order/HEAD/docs/settings.png" alt="Optional GitHub Sponsors Pro controls and price before sign in" width="720">

Pro lets each view choose a custom rank property. For example, use `reading_order` for a research sequence and `draft_order` for a chapter plan. Moving a row in one ordering leaves the other property's number alone. All notes remain ordinary Markdown files, and their saved numbers remain available even when Pro is off.

Without Pro, new views use `manual_order`. In a view configured with a custom field, a move without Pro shows the Pro notice and writes nothing. The rank property of the notes is unchanged. The core row ordering feature has no row limit or trial period.

## Install

Open Settings, Community plugins, Browse. Search for Bases Manual Order, install it and enable it. Also enable the core Bases plugin. The view appears in the view type menu of a base.

For manual installation, put `main.js`, `manifest.json` and `styles.css` from a release in `<vault>/.obsidian/plugins/bases-manual-order/`. Reload community plugins and enable it. This version needs Obsidian 1.13.4 or newer. It uses public Bases APIs and supports desktop and mobile.

## Usage

1. Open a base that shows Markdown notes.
2. Add a view and choose Manual order as its type.
3. Select the properties you want to see through the Properties menu.
4. Choose Table or List in the view options.
5. Drag a handle onto the row that should follow it, or use the arrow buttons.
6. Reopen the base to see the order read from your saved note properties.

To show the same order in a native Bases table, sort that table ascending by `manual_order`. The plugin supplies its own view and does not add handles to the built-in table or list. Numeric ranks determine the order in this view.

Use one rank property across views of the same queue. Choose separate fields with Pro for unrelated queues. Property names must start with a letter or underscore and contain only letters, numbers, underscore characters or hyphens, with at most 80 characters.

## Settings

After a minor or major update, this plugin opens one What's new tab in the background. The tab and settings card suggest other NoteMods plugins and Zovo Chat and link to notemods.com for feedback ([privacy](https://notemods.com/privacy/)). The tab sends no data. Turn the tab off in Settings.

The view options contain Layout and Rank property. They are saved with the view in the base configuration. The plugin settings tab explains the default field and contains the optional GitHub sign in. There is no startup payment prompt.

Only notes shown in the affected group are updated. Hidden notes keep their numbers and may share ranks with visible notes. Clear filters and result limits to arrange a complete queue.

## FAQ

Can I undo a move? Use the opposite move button to put the row back. This plugin does not add an undo history. Keep normal vault backups for recovery of earlier property values.

What happens if a write fails? Each note is updated through Obsidian's frontmatter API, with a check that its rank still matches the planned value. A failure stops further writes and attempts to restore completed writes to their previous ranks. If restoration fails or a rank changed concurrently, a notice names the affected notes for review. A group update is not a transaction across files.

## NoteMods Pro

One sponsorship activates Pro in this plugin and across every NoteMods plugin. After 150 licenses sold, the founding tier is closed. Pick [$29 lifetime one-time](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690565&frequency=one-time) (before the next tier moves to $49 and then $79) or [$9/mo monthly (cancel anytime)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690564&frequency=recurring) on GitHub Sponsors.

| Plan | Price | Included |
| --- | --- | --- |
| Free | $0 | Core features with no account required |
| NoteMods Pro lifetime | $29 once (next tier $49, then $79) | Lifetime Pro features in this plugin and every NoteMods plugin |
| NoteMods Pro monthly | $9/mo (cancel anytime) | All Pro features in this plugin and every NoteMods plugin while active |

Explore the [NoteMods starter vault](https://notemods.com/starter-vault/), browse [free NoteMods tools](https://notemods.com/tools/), or use the [quick install guide](https://notemods.com/install-now/) to get set up in minutes.
## Payment, account and network

The core features are free. Pro features need a GitHub Sponsors sponsorship of theluckystrike: $9 a month or more, or $29 once. A total payment of $29 meets the payment requirement for Pro without further payment. Sign-in and the checks below still apply. Your notes stay readable and editable with or without Pro.

[One payment turns on Pro in every NoteMods plugin](https://notemods.com/pro/).

GitHub handles the payment. Sponsor at https://notemods.com/pro/go?p=bases-manual-order&s=readme. You need no account for the free features. Pro needs the GitHub account that sponsors.

Until you select "Sign in with GitHub" in the settings, Bases Manual Order makes no network requests. Sign in uses the GitHub device flow. Bases Manual Order sends its public client ID and the scope `read:user` to `https://github.com/login/device/code` and shows you a code. While you enter the code at https://github.com/login/device, it asks `https://github.com/login/oauth/access_token` every few seconds to check the sign-in status. The scope permits profile reads only. GitHub needs this access to show the sponsorship tier. It grants no repository scope and no write access.

After sign in, Bases Manual Order sends one query to `https://api.github.com/graphql`. It checks if the signed-in account sponsors theluckystrike. It asks for the tier and the total payment to theluckystrike. The plugin reuses a successful check for 7 days. Failed checks can retry after 6 hours. Select Refresh to request an earlier check. It sends no note content, file names or other vault data, and it has no telemetry.

After a successful check, Pro can work offline for up to 14 days. Sign out or a negative sponsorship answer turns Pro off. The plugin stores the GitHub token through the secret storage API of Obsidian. It does not put the token in its saved settings or its local sponsorship data. The local storage of this device keeps your GitHub login, the tier and the time of the last check. Sign out clears the token. You can also revoke the access in your GitHub settings, under Applications.

## Support

Report reproducible problems through the repository issue tracker. Include your Obsidian version, layout, property name and whether filters or grouping were active. Use a small example with private information removed. Visit [NoteMods](https://notemods.com/) for the product collection. The source is available under the MIT license.

## Free and Pro comparison

| Feature | Free | NoteMods Pro ($29 once or $9 monthly) |
| --- | --- | --- |
| Core plugin workflow | Included | Included |
| Saved presets and Pro options | Limited | Included across all 278+ NoteMods plugins |
| Activation method | None needed | Instant GitHub sign-in with no license keys |
| Obsidian Starter Vaults | [35 free Starter Vaults](https://notemods.com/starter-vault/) | [35 free Starter Vaults](https://notemods.com/starter-vault/) |

- [Get lifetime Pro ($29 once)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690565&frequency=one-time)
- [Start monthly Pro ($9/mo, cancel anytime)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690564&frequency=recurring)
- [Try 60 free Obsidian browser tools](https://notemods.com/tools/)
- [Download 35 Obsidian Starter Vaults](https://notemods.com/starter-vault/)

## Need a custom Obsidian plugin for work

If your team needs a workflow beyond off-the-shelf plugins, [NoteMods Custom](https://notemods.com/custom/) builds private Obsidian plugins with fixed scopes ($199 tweak, $999 sprint, or $9,999 same-day dedicated build). If you only want Pro features across every NoteMods plugin, [NoteMods Pro](https://notemods.com/pro/) covers the full catalog for $9/mo monthly or $29 lifetime.
