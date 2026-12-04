
import ts from 'typescript';
import path from 'node:path';

import {
  HTTP_METHODS,
  EXPRESS_RECEIVER_PATTERN,
} from './scanner.constants';

export interface DiscoveredRoute {
  method: string;
  path: string;
  routeFile: string;
  lineNumber: number;
}

function getStringValue(
  expression: ts.Expression,
): string | null {
  if (
    ts.isStringLiteral(expression) ||
    ts.isNoSubstitutionTemplateLiteral(expression)
  ) {
    return expression.text;
  }

  return null;
}

function getRouteMethod(
  expression: ts.Expression,
): string | null {
  if (!ts.isPropertyAccessExpression(expression)) {
    return null;
  }

  const method = expression.name.text.toLowerCase();

  if (
    HTTP_METHODS.includes(
      method as (typeof HTTP_METHODS)[number],
    )
  ) {
    return method.toUpperCase();
  }

  return null;
}

function getReceiverName(
  expression: ts.Expression,
): string | null {
  if (ts.isPropertyAccessExpression(expression)) {
    return expression.expression.getText();
  }

  return null;
}

export function discoverRoutes(
  filePath: string,
  sourceCode: string,
): DiscoveredRoute[] {
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceCode,
    ts.ScriptTarget.Latest,
    true,
  );

  const routes: DiscoveredRoute[] = [];

  function visit(node: ts.Node): void {
    if (ts.isCallExpression(node)) {
      const method = getRouteMethod(node.expression);
      const receiver = getReceiverName(node.expression);

      if (
        method &&
        receiver &&
        EXPRESS_RECEIVER_PATTERN.includes(
          receiver as (typeof EXPRESS_RECEIVER_PATTERN)[number],
        ) &&
        node.arguments.length > 0
      ) {
        const routePath = getStringValue(node.arguments[0]);

        if (routePath !== null) {
          const lineNumber =
            sourceFile.getLineAndCharacterOfPosition(
              node.getStart(sourceFile),
            ).line + 1;

          routes.push({
            method,
            path: routePath,
            routeFile: path.normalize(filePath),
            lineNumber,
          });
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  return routes;
}
