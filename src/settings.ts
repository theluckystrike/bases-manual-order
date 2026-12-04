import { PluginSettingTab, type Setting, type SettingDefinitionItem } from 'obsidian';
import { sponsorUrl } from './license/index';
import { fillAccountSetting, fillGetProSetting, proNoticeKind, renderProValueCard } from './license/github-obsidian';
import { PRO_UI, SPONSORS, isPro } from './pro';
import type BasesManualOrderPlugin from './main';
import { helloSettingItems } from './hello/settings';
export class BasesManualOrderSettingTab extends PluginSettingTab {
	constructor(app: ConstructorParameters<typeof PluginSettingTab>[0], private readonly host: BasesManualOrderPlugin) { super(app, host); }
	getSettingDefinitions(): SettingDefinitionItem[] {
		// The product rows, then the "More from NoteMods" card (packages/hello).
		return [...this.productSettingDefinitions(), ...helloSettingItems()];
	}

	productSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{ name: 'Row ordering', desc: 'Choose Manual order in a Bases view menu. Drag a handle or use the up and down buttons. The default numeric property is manual_order.' },
			{ name: 'Pro catalog value', visible: () => !this.host.pro || proNoticeKind(this.host.pro) === 'pitch', render: (setting: Setting) => {
				setting.settingEl.empty();
				renderProValueCard(setting.settingEl, {
					pluginId: 'bases-manual-order',
					surface: 'settings',
					detail: PRO_UI.proSummary,
					proFeatures: [
						'Assign a custom numeric rank property per Bases view (such as reading_order or draft_order)',
						'Maintain independent manual queues across different views without overwriting other ranks',
						'Keep saved custom rank values in plain Markdown frontmatter for sorting in native Bases tables',
					],
				});
			} },
			...(this.host.pro ? [
				...(!isPro() ? [{ name: 'Get pro', render: (setting: Parameters<typeof fillGetProSetting>[0]) => {
					fillGetProSetting(setting, this.host.pro!, PRO_UI);
					setting.setDesc(createFragment(f => {
						f.appendText('Pro adds custom rank properties. $29 once or $9 a month. ');
						f.createEl('a', { text: 'Get Pro for $29', href: sponsorUrl({ ...SPONSORS, source: 'bases-manual-order' }) });
					}));
				} }] : []),
				{ name: 'GitHub account', render: (setting: Parameters<typeof fillAccountSetting>[0]) => fillAccountSetting(setting, this.host.pro!, PRO_UI) },
			] : []),
		];
	}
}
