import * as fs from 'node:fs';
import * as path from 'node:path';
import * as ts from 'typescript';

const SRC_DIR = __dirname;

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
    } else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts')) {
      results.push(fullPath);
    }
  }
  return results;
}

function extractModuleSpecifiers(filePath: string): string[] {
  const content = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.ES2022,
    true,
  );
  const specifiers: string[] = [];

  const visit = (node: ts.Node): void => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specifiers.push(node.moduleSpecifier.text);
    } else if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference) &&
      ts.isStringLiteral(node.moduleReference.expression)
    ) {
      specifiers.push(node.moduleReference.expression.text);
    } else if (ts.isCallExpression(node) && node.arguments.length > 0) {
      const firstArg = node.arguments[0];
      const isRequire =
        ts.isIdentifier(node.expression) && node.expression.text === 'require';
      const isDynamicImport =
        node.expression.kind === ts.SyntaxKind.ImportKeyword;

      if ((isRequire || isDynamicImport) && ts.isStringLiteral(firstArg)) {
        specifiers.push(firstArg.text);
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return specifiers;
}

function resolveRelativePath(filePath: string, specifier: string): string | null {
  if (!specifier.startsWith('.')) {
    return null;
  }
  const resolved = path.resolve(path.dirname(filePath), specifier);
  return path.relative(SRC_DIR, resolved).replace(/\\/g, '/');
}

function resolveCircle(filePath: string, specifier: string): string | null {
  if (!specifier.startsWith('.')) {
    return `EXTERNAL:${specifier}`;
  }
  const relative = resolveRelativePath(filePath, specifier);
  return relative?.split('/')[0] ?? null;
}

describe('Clean Architecture — The Dependency Rule (AST TypeScript)', () => {
  it('Círculo 1 (entities/) não pode depender de nenhuma outra camada nem de bibliotecas externas', () => {
    // Arrange
    const files = collectSourceFiles(path.join(SRC_DIR, 'entities'));
    const violations: string[] = [];

    // Act
    for (const file of files) {
      for (const imp of extractModuleSpecifiers(file)) {
        const target = resolveCircle(file, imp);
        if (target !== 'entities') {
          violations.push(`${path.relative(SRC_DIR, file)} -> ${imp}`);
        }
      }
    }

    // Assert
    expect(violations).toEqual([]);
  });

  it('Círculo 2 (use-cases/) só pode depender de use-cases/ e entities/ (zero libs externas)', () => {
    // Arrange
    const files = collectSourceFiles(path.join(SRC_DIR, 'use-cases'));
    const allowed = new Set(['entities', 'use-cases']);
    const violations: string[] = [];

    // Act
    for (const file of files) {
      for (const imp of extractModuleSpecifiers(file)) {
        const target = resolveCircle(file, imp);
        if (!target || !allowed.has(target)) {
          violations.push(`${path.relative(SRC_DIR, file)} -> ${imp}`);
        }
      }
    }

    // Assert
    expect(violations).toEqual([]);
  });

  it('Círculo 3 (interface-adapters/) só pode depender de Círculos 1, 2 e 3 (zero frameworks)', () => {
    // Arrange
    const files = collectSourceFiles(path.join(SRC_DIR, 'interface-adapters'));
    const allowed = new Set(['entities', 'use-cases', 'interface-adapters']);
    const violations: string[] = [];

    // Act
    for (const file of files) {
      for (const imp of extractModuleSpecifiers(file)) {
        const target = resolveCircle(file, imp);
        if (!target || !allowed.has(target)) {
          violations.push(`${path.relative(SRC_DIR, file)} -> ${imp}`);
        }
      }
    }

    // Assert
    expect(violations).toEqual([]);
  });

  it('Círculo 4 (frameworks-and-drivers/) só pode depender de libs externas e dos Círculos 1 a 4 (nunca main/ ou fora de src/)', () => {
    // Arrange
    const files = collectSourceFiles(
      path.join(SRC_DIR, 'frameworks-and-drivers'),
    );
    const allowedCircles = new Set([
      'entities',
      'use-cases',
      'interface-adapters',
      'frameworks-and-drivers',
    ]);
    const violations: string[] = [];

    // Act
    for (const file of files) {
      for (const imp of extractModuleSpecifiers(file)) {
        const target = resolveCircle(file, imp);
        const isExternal = target?.startsWith('EXTERNAL:') ?? false;
        if (!isExternal && (!target || !allowedCircles.has(target))) {
          violations.push(`${path.relative(SRC_DIR, file)} -> ${imp}`);
        }
      }
    }

    // Assert
    expect(violations).toEqual([]);
  });

  it('Círculo 4: web/ nunca pode importar database/ (HTTP não acessa banco diretamente)', () => {
    // Arrange
    const files = collectSourceFiles(
      path.join(SRC_DIR, 'frameworks-and-drivers', 'web'),
    );
    const violations: string[] = [];

    // Act
    for (const file of files) {
      for (const imp of extractModuleSpecifiers(file)) {
        const relative = resolveRelativePath(file, imp);
        if (relative?.startsWith('frameworks-and-drivers/database/')) {
          violations.push(`${path.relative(SRC_DIR, file)} -> ${imp}`);
        }
      }
    }

    // Assert
    expect(violations).toEqual([]);
  });

  it('Círculo 4: database/ nunca pode importar web/ nem interface-adapters/', () => {
    // Arrange
    const files = collectSourceFiles(
      path.join(SRC_DIR, 'frameworks-and-drivers', 'database'),
    );
    const violations: string[] = [];

    // Act
    for (const file of files) {
      for (const imp of extractModuleSpecifiers(file)) {
        const relative = resolveRelativePath(file, imp);
        if (
          relative?.startsWith('frameworks-and-drivers/web/') ||
          relative?.startsWith('interface-adapters/')
        ) {
          violations.push(`${path.relative(SRC_DIR, file)} -> ${imp}`);
        }
      }
    }

    // Assert
    expect(violations).toEqual([]);
  });
});
