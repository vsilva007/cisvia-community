import {statusAppearance, statusTranslationKey} from './entity-status';

describe('entity status presentation', () => {
  it('distinguishes entity-specific status meanings', () => {
    expect(statusAppearance('order', 4).tone).toBe('warning');
    expect(statusAppearance('planning', 4).tone).toBe('danger');
    expect(statusAppearance('chargeOrder', 4).tone).toBe('danger');
    expect(statusAppearance('order', 5).tone).toBe('warning');
    expect(statusAppearance('chargeOrder', 5).tone).toBe('active');
    expect(statusAppearance('planning', 5).tone).toBe('complete');
  });
  it('maps entity-specific meanings to translation keys', () => {
    expect(statusTranslationKey('order', 5)).toBe('ENTITY_STATUS_PLANNED_NO_CHARGE');
    expect(statusTranslationKey('chargeOrder', 5)).toBe('ENTITY_STATUS_PLANNED');
    expect(statusTranslationKey('planning', 5)).toBe('ENTITY_STATUS_COMPLETED');
    expect(statusTranslationKey('order', 6)).toBe('ENTITY_STATUS_PLANNED_CONSTRUCTION');
    expect(statusTranslationKey('order', 999)).toBe('');
  });
  it('uses a neutral fallback for unknown statuses', () => {
    expect(statusAppearance('order', 999).tone).toBe('neutral');
  });
});
