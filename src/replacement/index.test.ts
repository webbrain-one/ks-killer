import { Project } from 'ts-morph';
import { findKSDeclaration, ICoreOptions } from '.';

describe('findKSDeclaration', () => {
  let project: Project;

  beforeEach(() => {
    project = new Project({ useInMemoryFileSystem: true });
    project.createSourceFile(
      'KillSwitches.ts',
      `import {_SPKillSwitch} from 'mock';

      export function isKS1Activated(): boolean {
        return _SPKillSwitch.isActivated(
          '39ededd5-f5aa-441c-9197-e312dea3ec45' /* '9/30/2021', 'Trailing comments' */
        );
      }

      export function isKS2Activated(): boolean {
        return _SPKillSwitch.isActivated(
          '206418a9-ae27-4fc7-86e0-6ec41bad3b3e'
          /* '10/30/2021', 'Block comments' */
        );
      }

      export function isKS3Activated(): boolean {
        return KillSwitch.isActivated(
          'fda23cae-fe14-4b03-84ee-500f20112dbe',
          '11/30/2021',
          'Second argument is date'
        );
      }`
    );
  });

  it('should find KS by targetId', () => {
    const options: ICoreOptions = { targetId: '39ededd5-f5aa-441c-9197-e312dea3ec45' };
    const result = findKSDeclaration(project, options);
    expect(result.ksDecls.length).toBe(1);
    expect(result.guids).toContain('39ededd5-f5aa-441c-9197-e312dea3ec45');
  });

  it('should find KS by thresholdDate', () => {
    const options: ICoreOptions = { thresholdDate: new Date('10/31/2021') };
    const result = findKSDeclaration(project, options);
    expect(result.ksDecls.length).toBe(2);
    expect(result.guids).toContain('39ededd5-f5aa-441c-9197-e312dea3ec45');
    expect(result.guids).toContain('206418a9-ae27-4fc7-86e0-6ec41bad3b3e');
  });

  it('should find KS by ksFilePath', () => {
    const options: ICoreOptions = {
      targetId: '39ededd5-f5aa-441c-9197-e312dea3ec45',
      ksFilePath: 'KillSwitches.ts'
    };
    const result = findKSDeclaration(project, options);
    expect(result.ksDecls.length).toBe(1);
  });

  it('should handle invalid ksFilePath', () => {
    const mockConsoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const options: ICoreOptions = { ksFilePath: 'nonexistent.ts' };
    const result = findKSDeclaration(project, options);
    expect(result.ksDecls.length).toBe(0);
    expect(mockConsoleError).toHaveBeenCalledWith('Invalid KS file path: nonexistent.ts');
    mockConsoleError.mockRestore();
  });

  it('should return empty if targetId does not match', () => {
    const options: ICoreOptions = { targetId: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx' };
    const result = findKSDeclaration(project, options);
    expect(result.ksDecls.length).toBe(0);
  });
});
