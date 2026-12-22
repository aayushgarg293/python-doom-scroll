import type { Card, PageAction } from './types';

/** A card whose files hold this page is a browser card: its code is the page's script. */
export const PAGE_FILE = 'index.html';

export function isBrowserCard(card: Card): boolean {
  return card.files !== undefined && PAGE_FILE in card.files;
}

/** The reader's clicks and typing, as the card says them: "click #add, then type Riya into #name". */
export function actionsText(actions: PageAction[]): string {
  return actions.map((a) => ('click' in a ? `click ${a.click}` : `type ${a.type} into ${a.into}`)).join(', then ');
}
