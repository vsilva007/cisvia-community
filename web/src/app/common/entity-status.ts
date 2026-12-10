export type StatusEntity = 'order' | 'chargeOrder' | 'planning';
export type StatusTone = 'new' | 'active' | 'ready' | 'complete' | 'warning' | 'danger' | 'neutral';

const tones: Record<StatusEntity, Record<number, StatusTone>> = {
  order: {0: 'new', 1: 'ready', 2: 'complete', 3: 'active', 4: 'warning', 5: 'warning', 6: 'warning'},
  chargeOrder: {0: 'new', 1: 'ready', 2: 'complete', 4: 'danger', 5: 'active', 7: 'neutral', 8: 'warning', 9: 'neutral'},
  planning: {'-1': 'warning', 0: 'new', 1: 'active', 2: 'ready', 3: 'active', 4: 'danger', 5: 'complete', 6: 'ready'}
};
const icons: Record<StatusTone, string> = {
  new: 'far fa-clock', active: 'fas fa-truck', ready: 'fas fa-check', complete: 'fas fa-check-circle',
  warning: 'fas fa-exclamation-circle', danger: 'fas fa-exclamation-triangle', neutral: 'fas fa-minus-circle'
};
export function statusAppearance(entity: StatusEntity, status: number) {
  const tone = tones[entity]?.[status] || 'neutral';
  return {tone, icon: icons[tone]};
}

const statusNames: Record<StatusEntity, Record<number, string>> = {
  order: {0: 'NEW', 1: 'READY', 2: 'COMPLETED', 3: 'PLANNED', 4: 'CONSTRUCTION', 5: 'PLANNED_NO_CHARGE', 6: 'PLANNED_CONSTRUCTION'},
  chargeOrder: {0: 'NEW', 1: 'ASSIGNED', 2: 'COMPLETED', 4: 'ERROR', 5: 'PLANNED', 7: 'LOCKED', 8: 'EXPIRED', 9: 'CANCELLED'},
  planning: {'-1': 'CONSTRUCTION', 0: 'NEW', 1: 'SENT', 2: 'DONE', 3: 'PROGRESS', 4: 'INCIDENCE', 5: 'COMPLETED', 6: 'ACCEPTED'}
};
export function statusTranslationKey(entity: StatusEntity, status: number): string {
  const name = statusNames[entity]?.[status];
  return name ? 'ENTITY_STATUS_' + name : '';
}
