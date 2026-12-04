
import ts from 'typescript';

export type JsonSchema = {
  type?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  additionalProperties?: boolean;
  format?: string;
};

export interface InferredResponse {
  responseSchema: JsonSchema | null;
  statusCode: number | null;
}

// Convert a TypeScript expression into a JSON schema.
function inferExpression(expression: ts.Expression): JsonSchema {
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isTypeAssertionExpression(expression) ||
    ts.isSatisfiesExpression(expression)
  ) {
    return inferExpression(expression.expression);
  }

  if (
    ts.isStringLiteral(expression) ||
    ts.isNoSubstitutionTemplateLiteral(expression)
  ) {
    return { type: 'string' };
  }

  if (ts.isNumericLiteral(expression)) {
    return { type: 'number' };
  }

  if (
    expression.kind === ts.SyntaxKind.TrueKeyword ||
    expression.kind === ts.SyntaxKind.FalseKeyword
  ) {
    return { type: 'boolean' };
  }

  if (expression.kind === ts.SyntaxKind.NullKeyword) {
    return { type: 'null' };
  }

  if (ts.isArrayLiteralExpression(expression)) {
    const firstItem = expression.elements[0];

    return {
      type: 'array',
      items: firstItem
        ? inferExpression(firstItem)
        : {},
    };
  }

  if (ts.isObjectLiteralExpression(expression)) {
    const properties: Record<string, JsonSchema> = {};
    const required: string[] = [];

    for (const property of expression.properties) {
      if (!ts.isPropertyAssignment(property)) {
        continue;
      }

      let propertyName: string | undefined;

      if (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) {
        propertyName = property.name.text;
      } else if (ts.isNumericLiteral(property.name)) {
        propertyName = property.name.text;
      }

      if (!propertyName) {
        continue;
      }

      properties[propertyName] = inferExpression(property.initializer);
      required.push(propertyName);
    }

    return {
      type: 'object',
      properties,
      required,
      additionalProperties: false,
    };
  }

  // Unknown expressions are represented by an empty schema.
  return {};
}

// Extract status code from res.status(201).json(...)
function getStatusCode(expression: ts.Expression): number | null {
  if (!ts.isPropertyAccessExpression(expression)) {
    return null;
  }

  const receiver = expression.expression;

  if (!ts.isCallExpression(receiver)) {
    return null;
  }

  if (!ts.isPropertyAccessExpression(receiver.expression)) {
    return null;
  }

  if (receiver.expression.name.text !== 'status') {
    return null;
  }

  const statusArgument = receiver.arguments[0];

  if (statusArgument && ts.isNumericLiteral(statusArgument)) {
    return Number(statusArgument.text);
  }

  return null;
}

export function inferRouteResponseSchema(
  sourceCode: string,
  method: string,
  routePath: string,
): InferredResponse {
  const sourceFile = ts.createSourceFile(
    'repository.ts',
    sourceCode,
    ts.ScriptTarget.Latest,
    true,
  );

  let result: InferredResponse = {
    responseSchema: null,
    statusCode: null,
  };

  function findResponse(node: ts.Node): boolean {
    if (!ts.isCallExpression(node)) {
      return false;
    }

    if (!ts.isPropertyAccessExpression(node.expression)) {
      return false;
    }

    const responseMethod = node.expression.name.text;

    if (responseMethod !== 'json' && responseMethod !== 'send') {
      return false;
    }

    const responseArgument = node.arguments[0];

    if (!responseArgument) {
      return false;
    }

    result = {
      responseSchema: inferExpression(responseArgument),
      statusCode: getStatusCode(node.expression),
    };

    return true;
  }

  function findInsideHandler(node: ts.Node): boolean {
    if (findResponse(node)) {
      return true;
    }

    let found = false;

    ts.forEachChild(node, (child) => {
      if (!found) {
        found = findInsideHandler(child);
      }
    });

    return found;
  }

  function visit(node: ts.Node): boolean {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const routeMethod = node.expression.name.text.toLowerCase();
      const routeArgument = node.arguments[0];

      if (
        routeMethod === method.toLowerCase() &&
        routeArgument &&
        ts.isStringLiteral(routeArgument) &&
        routeArgument.text === routePath
      ) {
        const handler = node.arguments[node.arguments.length - 1];

        if (
          handler &&
          (ts.isArrowFunction(handler) || ts.isFunctionExpression(handler))
        ) {
          return findInsideHandler(handler);
        }
      }
    }

    let found = false;

    ts.forEachChild(node, (child) => {
      if (!found) {
        found = visit(child);
      }
    });

    return found;
  }

  visit(sourceFile);

  return result;
}
