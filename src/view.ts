import { BasesView, Modal, Notice, setIcon, type App, type TFile, type BasesAllOptions, type BasesEntry, type QueryController } from 'obsidian';
import { DEFAULT_PROPERTY, planMove, rankProperty, sortRows, type RankWrite, type Row } from './order';
import { PRO_CUSTOM_RANK, PRO_LOCKED_VIEW, isPro, onProChange, proNotice, proText } from './pro';
export function viewOptions(): BasesAllOptions[] {
	return [
		{ type: 'dropdown', key: 'manualLayout', displayName: 'Layout', default: 'table', options: { table: 'Table', list: 'List' } },
		{ type: 'text', key: 'manualRank', displayName: 'Rank property (custom names need Pro)', default: 'manual_order', placeholder: 'manual_order' },
	];
}
function isMarkdownFile(file: { extension?: string } | null | undefined): boolean {
	return typeof file?.extension === 'string' && file.extension.toLowerCase() === 'md';
}
export class ManualOrderView extends BasesView {
	type = 'bases-manual-order';
	private readonly root: HTMLElement;
	private statusEl: HTMLElement | null = null;
	private busy = false;
	private unloaded = false;
	private dragged: { id: string; group: number } | null = null;
	constructor(controller: QueryController, container: HTMLElement) {
		super(controller); this.root = container.createDiv({ cls: 'bmo-view' });
	}
	onload(): void { this.unloaded = false; this.register(onProChange(() => this.onDataUpdated())); }
	onunload(): void { this.unloaded = true; this.dragged = null; this.statusEl = null; this.root.empty(); }
	private ensureStatusEl(): HTMLElement {
		if (this.statusEl && this.statusEl.parentElement === this.root) return this.statusEl;
		this.statusEl = this.root.createDiv({ cls: 'bmo-sr-only', attr: { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' } });
		return this.statusEl;
	}
	private announce(message: string): void {
		if (this.unloaded) return;
		this.ensureStatusEl().textContent = message;
	}
	private rows(entries: BasesEntry[], property: string): Row[] {
		return entries.filter(e => isMarkdownFile(e?.file)).map(e => ({ id: e.file.path, rank: this.app.metadataCache.getFileCache(e.file)?.frontmatter?.[property] as unknown }));
	}
	onDataUpdated(): void {
		if (this.unloaded || this.busy || !this.data) return;
		const active = this.root.doc?.activeElement ?? this.root.ownerDocument?.activeElement;
		const focused = active && this.root.contains(active) ? active.getAttribute('aria-label') : null;
		const focusedHref = active && this.root.contains(active) ? active.getAttribute('data-href') : null;
		const status = this.ensureStatusEl();
		for (const child of Array.from(this.root.childNodes)) {
			if (child !== status) child.remove();
		}
		let property: string;
		try { property = rankProperty(this.config.get('manualRank'), true); }
		catch (error) { this.root.createEl('p', { text: String(error) }); return; }
		this.root.createEl('p', { cls: 'bmo-hint', text: `Drag a handle onto a row to place it before that row. Rank: ${property}. Up and down buttons or Alt+Up and Alt+Down also reorder rows.` });
		const locked = property !== DEFAULT_PROPERTY && !isPro();
		if (locked) this.root.createEl('p', { text: proText(PRO_LOCKED_VIEW) });
		const list = this.config.get('manualLayout') === 'list';
		const groups = this.data.groupedData ?? [];
		if (!this.data.data?.length) this.root.createEl('p', { text: 'No notes match this base. Change its filters to show notes.' });
		groups.forEach((group, groupIndex) => {
			const section = this.root.createDiv({ cls: 'bmo-group' });
			const groupLabel = group.hasKey() ? (group.key?.toString() ?? 'No group') : '';
			if (groupLabel) section.createEl('h3', { text: groupLabel });
			const entries = group.entries ?? [];
			const movable = sortRows(this.rows(entries, property));
			const rows = [...movable, ...entries.filter(e => e?.file && !isMarkdownFile(e.file)).map(e => ({ id: e.file.path, rank: undefined }))];
			const byPath = new Map(entries.filter(e => e?.file).map(e => [e.file.path, e]));
			const table = section.createEl('table', { cls: list ? 'bmo-table bmo-list' : 'bmo-table', attr: { 'aria-label': groupLabel ? `Manual order for ${groupLabel}` : 'Manual order' } });
			const columns = list ? [] : (this.config.getOrder() ?? []).filter(p => p !== 'file.name');
			const head = table.createEl('thead').createEl('tr');
			for (const label of ['Move', 'Note', ...columns.map(p => this.config.getDisplayName(p))]) head.createEl('th', { text: label, attr: { scope: 'col' } });
			const body = table.createEl('tbody');
			rows.forEach((row, index) => {
				const entry = byPath.get(row.id);
				if (!entry) return;
				const tr = body.createEl('tr', { attr: { 'data-path': row.id } });
				const controls = tr.createEl('td', { cls: 'bmo-controls' });
				// A free user with a custom rank property also gets the controls: a move shows the Pro notice (move()).
				if (isMarkdownFile(entry.file)) {
					const handle = controls.createEl('button', { text: '⠿', attr: { type: 'button', 'aria-label': `Drag ${entry.file.basename}`, title: 'Drag to reorder', draggable: 'true', tabindex: '-1', 'aria-hidden': 'true' } });
					handle.addEventListener('dragstart', event => {
						this.dragged = { id: row.id, group: groupIndex };
						tr.addClass('bmo-dragging');
						event.dataTransfer?.setData('text/plain', row.id);
						if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
					});
					handle.addEventListener('dragend', () => { this.dragged = null; tr.removeClass('bmo-dragging'); this.root.querySelectorAll('.bmo-drop-target').forEach(el => el.removeClass('bmo-drop-target')); });
					tr.addEventListener('dragover', event => {
						if (this.dragged?.group === groupIndex && this.dragged.id !== row.id) {
							event.preventDefault();
							if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
							this.root.querySelectorAll('.bmo-drop-target').forEach(el => el.removeClass('bmo-drop-target'));
							tr.addClass('bmo-drop-target');
						}
					});
					tr.addEventListener('dragleave', event => {
						const related = event.relatedTarget as Node | null;
						if (!related || !tr.contains(related)) tr.removeClass('bmo-drop-target');
					});
					tr.addEventListener('drop', event => {
						event.preventDefault(); const drag = this.dragged; this.dragged = null;
						this.root.querySelectorAll('.bmo-drop-target').forEach(el => el.removeClass('bmo-drop-target'));
						if (drag?.group === groupIndex && drag.id !== row.id) void this.move(groupIndex, drag.id, row.id, property);
					});
					tr.addEventListener('keydown', event => {
						if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
						if (event.key === 'ArrowUp' && index > 0) {
							event.preventDefault();
							const prev = movable[index - 1];
							if (prev) void this.move(groupIndex, row.id, prev.id, property);
						} else if (event.key === 'ArrowDown' && index < movable.length - 1) {
							event.preventDefault();
							void this.move(groupIndex, row.id, movable[index + 2]?.id ?? null, property);
						}
					});
					const up = controls.createEl('button', { cls: 'clickable-icon', attr: { type: 'button', 'aria-label': `Move ${entry.file.basename} up` } });
					setIcon(up, 'arrow-up');
					up.disabled = index === 0;
					up.addEventListener('click', () => {
						const prev = movable[index - 1];
						if (prev) void this.move(groupIndex, row.id, prev.id, property);
					});
					const down = controls.createEl('button', { cls: 'clickable-icon', attr: { type: 'button', 'aria-label': `Move ${entry.file.basename} down` } });
					setIcon(down, 'arrow-down');
					down.disabled = index === movable.length - 1;
					down.addEventListener('click', () => void this.move(groupIndex, row.id, movable[index + 2]?.id ?? null, property));
				}
				const link = tr.createEl('td').createEl('a', { text: entry.file.basename, href: entry.file.path, cls: 'internal-link', attr: { 'data-href': entry.file.path } });
				link.addEventListener('mouseover', event => this.app.workspace.trigger('hover-link', { event, source: this.type, hoverParent: this, targetEl: link, linktext: entry.file.path, sourcePath: '' }));
				link.addEventListener('click', event => { event.preventDefault(); void this.app.workspace.openLinkText(entry.file.path, '', event.ctrlKey || event.metaKey); });
				for (const column of columns) tr.createEl('td', { text: entry.getValue(column)?.toString() ?? '' });
			});
		});
		if (focused) {
			const buttons = Array.from(this.root.querySelectorAll<HTMLButtonElement>('button'));
			const exact = buttons.find(button => button.getAttribute('aria-label') === focused);
			if (exact && !exact.disabled) {
				exact.focus();
			} else if (exact?.disabled) {
				const fallbackLabel = focused.endsWith(' up')
					? `${focused.slice(0, -3)} down`
					: focused.endsWith(' down')
						? `${focused.slice(0, -5)} up`
						: null;
				const fallback = fallbackLabel ? buttons.find(button => button.getAttribute('aria-label') === fallbackLabel && !button.disabled) : null;
				fallback?.focus();
			}
		} else if (focusedHref) {
			const links = Array.from(this.root.querySelectorAll<HTMLAnchorElement>('a.internal-link'));
			const targetLink = links.find(link => link.getAttribute('data-href') === focusedHref);
			targetLink?.focus();
		}
	}
	confirmMove(count: number): Promise<boolean> {
		return new Promise(resolve => new RankConfirmModal(this.app, count, resolve).open());
	}
	async move(groupIndex: number, source: string, before: string | null, property: string): Promise<void> {
		// A free user can select the controls of a custom ordering: show what needs Pro and how to get it. Write nothing.
		if (property !== DEFAULT_PROPERTY && !isPro()) { proNotice(PRO_CUSTOM_RANK); return; }
		if (this.unloaded || this.busy) return;
		this.busy = true; this.root.setAttribute('aria-busy', 'true');
		const written: { file: TFile; write: RankWrite; hadProperty: boolean }[] = [];
		try {
			if (property !== rankProperty(this.config.get('manualRank'), true)) throw new Error('The rank property changed. Try again.');
			const group = this.data?.groupedData?.[groupIndex];
			if (!group) throw new Error('The group changed. Try again.');
			const movable = sortRows(this.rows(group.entries ?? [], property));
			const writes = planMove(movable, source, before);
			if (writes.length > 10 && !await this.confirmMove(writes.length)) return;
			if (this.unloaded) return;
			if (property !== DEFAULT_PROPERTY && !isPro()) throw new Error('Pro changed during confirmation. Try again.');
			if (property !== rankProperty(this.config.get('manualRank'), true)) throw new Error('The rank property changed. Try again.');
			// Check every file before writing. processFrontMatter then checks for edits made since the plan.
			const files = writes.map(w => {
				const file = this.app.vault.getFileByPath(w.id);
				if (!file || !isMarkdownFile(file)) throw new Error('Only Markdown notes can store ranks.');
				return { file, write: w };
			});
			for (const { file, write } of files) {
				let hadProperty = false;
				await this.app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
					if (frontmatter[property] !== write.previous) throw new Error('A rank changed during this move. Try again.');
					hadProperty = Object.prototype.hasOwnProperty.call(frontmatter, property);
					frontmatter[property] = write.rank;
				});
				written.push({ file, write, hadProperty });
			}
			if (writes.length > 0) {
				const remaining = movable.filter(r => r.id !== source);
				const newIndex = before === null ? remaining.length : remaining.findIndex(r => r.id === before);
				const movedFile = this.app.vault.getFileByPath(source);
				const label = movedFile?.basename ?? source;
				if (newIndex >= 0) this.announce(`Moved ${label} to position ${newIndex + 1} of ${movable.length}.`);
			}
		} catch (error) {
			const failed: string[] = [];
			for (const { file, write, hadProperty } of [...written].reverse()) {
				try {
					await this.app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
						if (frontmatter[property] !== write.rank) throw new Error('Rank changed since this move.');
						if (hadProperty) frontmatter[property] = write.previous;
						else delete frontmatter[property];
					});
				} catch { failed.push(file.path); }
			}
			const recovery = failed.length ? ` Could not restore: ${failed.join(', ')}. Check these notes before retrying.` : ` Restored ${written.length} notes to their previous ranks.`;
			new Notice(`Could not complete the move:${recovery} ${error instanceof Error ? error.message : String(error)}`);
		} finally {
			this.busy = false;
			if (!this.unloaded) { this.root.removeAttribute('aria-busy'); this.onDataUpdated(); }
		}
	}
}

export class RankConfirmModal extends Modal {
	private accepted = false;
	constructor(app: App, private readonly count: number, private readonly done: (accepted: boolean) => void) { super(app); }
	onOpen(): void {
		this.setTitle('Confirm rank updates');
		this.contentEl.createEl('p', { text: `This move updates ${this.count} notes. Obsidian will re-serialize their frontmatter. Continue?` });
		const cancel = this.contentEl.createEl('button', { text: 'Cancel', attr: { type: 'button' } });
		cancel.addEventListener('click', () => this.close());
		const confirm = this.contentEl.createEl('button', { text: `Update ${this.count} notes`, cls: 'mod-cta', attr: { type: 'button' } });
		confirm.addEventListener('click', () => { this.accepted = true; this.close(); });
		cancel.focus();
	}
	onClose(): void { this.contentEl.empty(); this.done(this.accepted); }
}
