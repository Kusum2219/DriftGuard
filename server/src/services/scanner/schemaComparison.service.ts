import type { ChangeType, ChangeSeverity } from '@prisma/client';
import type { JsonSchema } from './responseSchema.service';

export interface DetectedSchemaChange {
  type: ChangeType;
  severity: ChangeSeverity;
  fieldPath: string;
  description: string;
}

function getRequiredFields(schema: JsonSchema): Set<string> {
  return new Set(schema.required ?? []);
}

export function compareSchemas(
  previousSchema: JsonSchema,
  currentSchema: JsonSchema,
  previousStatusCode?: number | null,
  currentStatusCode?: number | null,
): DetectedSchemaChange[] {
  const changes: DetectedSchemaChange[] = [];

  function compare(
    previous: JsonSchema,
    current: JsonSchema,
    currentPath: string,
  ): void {
    // 1. Detect data type changes
    if (
      previous.type &&
      current.type &&
      previous.type !== current.type
    ) {
      changes.push({
        type: 'FIELD_TYPE_CHANGED',
        severity: 'BREAKING',
        fieldPath: currentPath || '$',
        description: `Type changed from ${previous.type} to ${current.type}.`,
      });

      return;
    }

    const previousProperties = previous.properties ?? {};
    const currentProperties = current.properties ?? {};

    const previousRequired = getRequiredFields(previous);
    const currentRequired = getRequiredFields(current);

    // 2. Detect removed and modified fields
    for (const [fieldName, previousField] of Object.entries(
      previousProperties,
    )) {
      const fieldPath = currentPath
        ? `${currentPath}.${fieldName}`
        : fieldName;

      const currentField = currentProperties[fieldName];

      if (!currentField) {
        changes.push({
          type: 'FIELD_REMOVED',
          severity: 'BREAKING',
          fieldPath,
          description: `Response field "${fieldName}" was removed.`,
        });

        continue;
      }

      // Previously guaranteed field is now optional
      if (
        previousRequired.has(fieldName) &&
        !currentRequired.has(fieldName)
      ) {
        changes.push({
          type: 'REQUIRED_FIELD_REMOVED',
          severity: 'BREAKING',
          fieldPath,
          description: `Response field "${fieldName}" is no longer guaranteed to be present.`,
        });
      }

      // Previously optional field is now guaranteed
      if (
        !previousRequired.has(fieldName) &&
        currentRequired.has(fieldName)
      ) {
        changes.push({
          type: 'REQUIRED_FIELD_ADDED',
          severity: 'SAFE',
          fieldPath,
          description: `Response field "${fieldName}" is now guaranteed to be present.`,
        });
      }

      // Compare nested object fields and their types
      compare(previousField, currentField, fieldPath);
    }

    // 3. Detect newly added response fields
    for (const [fieldName] of Object.entries(currentProperties)) {
      if (previousProperties[fieldName]) {
        continue;
      }

      const fieldPath = currentPath
        ? `${currentPath}.${fieldName}`
        : fieldName;

      changes.push({
        type: 'FIELD_ADDED',
        severity: 'SAFE',
        fieldPath,
        description: `New response field "${fieldName}" was added.`,
      });
    }

    // 4. Compare array item structures
    if (previous.items && current.items) {
      compare(previous.items, current.items, `${currentPath}[]`);
    } else if (previous.items && !current.items) {
      changes.push({
        type: 'FIELD_TYPE_CHANGED',
        severity: 'BREAKING',
        fieldPath: currentPath ? `${currentPath}[]` : '$[]',
        description: 'Array item schema is no longer available.',
      });
    }
  }

  compare(previousSchema, currentSchema, '');

  // 5. Detect HTTP status code changes
  if (
    previousStatusCode !== null &&
    previousStatusCode !== undefined &&
    currentStatusCode !== null &&
    currentStatusCode !== undefined &&
    previousStatusCode !== currentStatusCode
  ) {
    changes.push({
      type: 'STATUS_CODE_CHANGED',
      severity: 'RISKY',
      fieldPath: 'statusCode',
      description: `HTTP status code changed from ${previousStatusCode} to ${currentStatusCode}.`,
    });
  }

  return changes;
}