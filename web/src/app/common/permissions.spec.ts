import {CommonUtils} from './common.utils';
import {Permission} from '../model/permission.model';

describe('Permission checks', () => {
  it('consistently denies repeated checks for an absent permission', () => {
    expect(CommonUtils.hasPermission('reports-home', [])).toBeFalse();
    expect(CommonUtils.hasPermission('reports-home', [])).toBeFalse();
  });

  it('evaluates the current user permissions on every check', () => {
    const allowed = [{name: 'reports-home'}] as Permission[];
    expect(CommonUtils.hasPermission('reports-home', allowed)).toBeTrue();
    expect(CommonUtils.hasPermission('reports-home', [])).toBeFalse();
    expect(CommonUtils.hasPermission('reports-home', null)).toBeFalse();
  });
});
