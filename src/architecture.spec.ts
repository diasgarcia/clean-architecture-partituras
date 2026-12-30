import * as fs from 'node:fs';
import { builtinModules } from 'node:module';
import * as path from 'node:path';
import * as ts from 'typescript';

const SRC_DIR = __dirname;
const PROJECT_ROOT = path.resolve(SRC_DIR, '..');
const NODE_BUILTINS = new Set([
  ...builtinModules,
  ...builtinModules.map((mod) => `node:${mod}`),
]);

function loadCompilerOptions(): ts.CompilerOptions {
  const tsconfigPath = path.join(PROJECT_ROOT, 'tsconfig.json');
  const configFile = ts.readConfigFile(tsconfigPath, (p) =>
    fs.readFileSync(p, 'utf8'),
  );
  const parsed = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    PROJECT_ROOT,
  );
  return parsed.options;
}

const COMPILER_OPTIONS = loadCompilerOptions();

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
    } else if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteral(node.argument.literal)
    ) {
      specifiers.push(node.argument.literal.text);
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

type ResolvedImportTarget =
  | { kind: 'external'; specifier: string }
  | { kind: 'internal'; relativePath: string; circle: string }
  | { kind: 'unresolved'; specifier: string };

function resolveImportTarget(
  filePath: string,
  specifier: string,
): ResolvedImportTarget {
  if (NODE_BUILTINS.has(specifier)) {
    return { kind: 'external', specifier };
  }

  const resolved = ts.resolveModuleName(
    specifier,
    filePath,
    COMPILER_OPTIONS,
    ts.sys,
  );

  if (!resolved.resolvedModule) {
    return { kind: 'unresolved', specifier };
  }

  if (resolved.resolvedModule.isExternalLibraryImport) {
    return { kind: 'external', specifier };
  }

  const relativePath = path
    .relative(SRC_DIR, resolved.resolvedModule.resolvedFileName)
    .replace(/\\/g, '/');

  return {
    kind: 'internal',
    relativePath,
    circle: relativePath.startsWith('..')
      ? `OUTSIDE_SRC:${relativePath}`
      : (relativePath.split('/')[0] ?? ''),
  };
}

describe('Clean Architecture — The Dependency Rule (AST + tsconfig resolver)', () => {
  it('Círculo 1 (entities/) não pode depender de nenhuma outra camada nem de bibliotecas externas', () => {
    // Arrange
    const files = collectSourceFiles(path.join(SRC_DIR, 'entities'));
    const violations: string[] = [];

    // Act
    for (const file of files) {
      for (const imp of extractModuleSpecifiers(file)) {
        const target = resolveImportTarget(file, imp);
        if (target.kind !== 'internal' || target.circle !== 'entities') {
          violations.push(
            `${path.relative(SRC_DIR, file)} -> ${imp} (${target.kind})`,
          );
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
        const target = resolveImportTarget(file, imp);
        if (target.kind !== 'internal' || !allowed.has(target.circle)) {
          violations.push(
            `${path.relative(SRC_DIR, file)} -> ${imp} (${target.kind})`,
          );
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
        const target = resolveImportTarget(file, imp);
        if (target.kind !== 'internal' || !allowed.has(target.circle)) {
          violations.push(
            `${path.relative(SRC_DIR, file)} -> ${imp} (${target.kind})`,
          );
        }
      }
    }

    // Assert
    expect(violations).toEqual([]);
  });

  it('Círculo 4 (frameworks-and-drivers/) só pode depender de libs externas resolvidas e dos Círculos 1 a 4 (nunca main/ ou não resolvidos)', () => {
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
        const target = resolveImportTarget(file, imp);
        if (
          target.kind === 'unresolved' ||
          (target.kind === 'internal' && !allowedCircles.has(target.circle))
        ) {
          violations.push(
            `${path.relative(SRC_DIR, file)} -> ${imp} (${target.kind})`,
          );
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
        const target = resolveImportTarget(file, imp);
        if (
          target.kind === 'internal' &&
          target.relativePath.startsWith('frameworks-and-drivers/database/')
        ) {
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
        const target = resolveImportTarget(file, imp);
        if (
          target.kind === 'internal' &&
          (target.relativePath.startsWith('frameworks-and-drivers/web/') ||
            target.relativePath.startsWith('interface-adapters/'))
        ) {
          violations.push(`${path.relative(SRC_DIR, file)} -> ${imp}`);
        }
      }
    }

    // Assert
    expect(violations).toEqual([]);
  });
});
