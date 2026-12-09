import { readFile } from 'node:fs/promises';
import ts from 'typescript';

import prisma from '../../config/prisma';
import { discoverSourceFiles } from './fileDiscovery.service';

interface DetectedConsumer {
  method: string;
  apiUrl: string;
  filePath: string;
  lineNumber: number;
  usageType: string;
}

const HTTP_METHODS = new Set([
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'OPTIONS',
  'HEAD',
]);

function getStringValue(node: ts.Expression | undefined): string | null {
  if (!node) return null;

  if (
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node)
  ) {
    return node.text;
  }

  return null;
}

function getProperty(
  properties: ts.NodeArray<ts.ObjectLiteralElementLike>,
  propertyName: string,
): ts.Expression | undefined {
  for (const property of properties) {
    if (
      ts.isPropertyAssignment(property) &&
      (
        (ts.isIdentifier(property.name) && property.name.text === propertyName) ||
        (ts.isStringLiteral(property.name) && property.name.text === propertyName)
      )
    ) {
      return property.initializer;
    }
  }

  return undefined;
}

function detectConsumers(
  sourceCode: string,
  filePath: string,
): DetectedConsumer[] {
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceCode,
    ts.ScriptTarget.Latest,
    true,
  );

  const consumers: DetectedConsumer[] = [];

  function addConsumer(
    method: string,
    apiUrl: string,
    node: ts.Node,
    usageType: string,
  ) {
    const normalizedMethod = method.toUpperCase();

    if (!HTTP_METHODS.has(normalizedMethod)) return;

    const lineNumber =
      sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;

    consumers.push({
      method: normalizedMethod,
      apiUrl,
      filePath,
      lineNumber,
      usageType,
    });
  }

  function visit(node: ts.Node): void {
    if (ts.isCallExpression(node)) {
      const expression = node.expression;

      // fetch('/api/users', { method: 'POST' })
      if (
        ts.isIdentifier(expression) &&
        expression.text === 'fetch'
      ) {
        const apiUrl = getStringValue(node.arguments[0]);

        if (apiUrl) {
          let method = 'GET';

          const options = node.arguments[1];

          if (options && ts.isObjectLiteralExpression(options)) {
            const methodValue = getStringValue(
              getProperty(options.properties, 'method'),
            );

            if (methodValue) method = methodValue;
          }

          addConsumer(method, apiUrl, node, 'fetch');
        }
      }

      // axios.get('/api/users')
      // axios.post('/api/users', data)
      // axios('/api/users')
      // axios({ url: '/api/users', method: 'POST' })
      if (ts.isPropertyAccessExpression(expression)) {
        const method = expression.name.text.toUpperCase();
        const receiver = expression.expression;

        if (
          ts.isIdentifier(receiver) &&
          receiver.text === 'axios' &&
          HTTP_METHODS.has(method)
        ) {
          const apiUrl = getStringValue(node.arguments[0]);

          if (apiUrl) {
            addConsumer(method, apiUrl, node, 'axios');
          }
        }
      }

      if (
        ts.isIdentifier(expression) &&
        expression.text === 'axios'
      ) {
        const firstArgument = node.arguments[0];

        if (firstArgument && ts.isObjectLiteralExpression(firstArgument)) {
          const apiUrl = getStringValue(
            getProperty(firstArgument.properties, 'url'),
          );

          const method =
            getStringValue(
              getProperty(firstArgument.properties, 'method'),
            ) ?? 'GET';

          if (apiUrl) {
            addConsumer(method, apiUrl, node, 'axios');
          }
        } else {
          const apiUrl = getStringValue(firstArgument);

          if (apiUrl) {
            addConsumer('GET', apiUrl, node, 'axios');
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  return consumers;
}

function normalizePath(value: string): string {
  let result = value.trim();

  try {
    if (/^https?:\/\//i.test(result)) {
      result = new URL(result).pathname;
    }
  } catch {
    return '';
  }

  result = result.split('?')[0].split('#')[0];

  if (!result.startsWith('/')) {
    result = `/${result}`;
  }

  if (result.length > 1) {
    result = result.replace(/\/+$/, '');
  }

  return result.replace(/\/+/g, '/');
}

function pathsMatch(apiUrl: string, endpointPath: string): boolean {
  const consumerPath = normalizePath(apiUrl);
  const backendPath = normalizePath(endpointPath);

  if (!consumerPath || !backendPath) return false;

  if (consumerPath === backendPath) return true;

  // Supports URLs with a base prefix, e.g. /api/users -> /users
  return consumerPath.endsWith(backendPath);
}

export async function mapProjectConsumers(
  projectId: string,
  repositoryPath: string,
) {
  const endpoints = await prisma.aPIEndpoint.findMany({
    where: { projectId },
    select: {
      id: true,
      method: true,
      path: true,
      routeFile: true,
    },
  });

  const files = await discoverSourceFiles(repositoryPath);
  const detectedConsumers: DetectedConsumer[] = [];

  for (const file of files) {
    // Avoid treating backend route files as frontend consumers
    if (
      file.relativePath.includes('server/') ||
      file.relativePath.includes('backend/')
    ) {
      continue;
    }

    try {
      const sourceCode = await readFile(file.absolutePath, 'utf-8');

      const consumers = detectConsumers(
        sourceCode,
        file.relativePath,
      );

      detectedConsumers.push(...consumers);
    } catch (error) {
      console.error(
        `Consumer scan failed for ${file.relativePath}:`,
        error,
      );
    }
  }

  const references: {
  endpointId: string;
  filePath: string;
  lineNumber: number;
  usageType: string;
  httpMethod: string;
  apiUrl: string;
}[] = [];

  for (const consumer of detectedConsumers) {
    const endpoint = endpoints.find(
      (item) =>
        item.method.toUpperCase() === consumer.method &&
        pathsMatch(consumer.apiUrl, item.path),
    );

    if (!endpoint) continue;

    references.push({
      endpointId: endpoint.id,
      filePath: consumer.filePath,
      lineNumber: consumer.lineNumber,
      usageType: consumer.usageType,
      httpMethod: consumer.method,
      apiUrl: consumer.apiUrl,
    });
  }

  await prisma.$transaction(async (tx) => {
    await tx.consumerReference.deleteMany({
      where: {
        endpoint: {
          projectId,
        },
      },
    });

    if (references.length > 0) {
      await tx.consumerReference.createMany({
        data: references,
      });
    }
  });

  return {
    filesScanned: files.length,
    consumersDetected: detectedConsumers.length,
    matchedConsumers: references.length,
  };
}
