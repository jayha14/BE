import { Types } from 'mongoose';

export function parseBoolean(value?: string): boolean {
  return value === 'true';
}

export function parseOptionalDate(value?: string): Date | undefined {
  if (!value) {
    return undefined;
  }
  return new Date(value);
}

export function parseObjectId(value?: string): Types.ObjectId | undefined {
  if (!value || !Types.ObjectId.isValid(value)) {
    return undefined;
  }
  return new Types.ObjectId(value);
}

export function collectIndexedValues(
  row: Record<string, string>,
  prefix: string,
): string[] {
  const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`^${escapedPrefix}\\[(\\d+)\\]$`);

  return Object.entries(row)
    .map(([key, value]) => {
      const match = key.match(pattern);
      if (!match || !value) {
        return null;
      }
      return { index: Number(match[1]), value };
    })
    .filter((entry): entry is { index: number; value: string } => entry !== null)
    .sort((a, b) => a.index - b.index)
    .map((entry) => entry.value);
}

export function collectObjectIds(
  row: Record<string, string>,
  prefix: string,
): Types.ObjectId[] {
  return collectIndexedValues(row, prefix)
    .filter((value) => Types.ObjectId.isValid(value))
    .map((value) => new Types.ObjectId(value));
}

export function buildNestedRef(
  row: Record<string, string>,
  prefix: string,
):
  | {
      _id: Types.ObjectId;
      email: string;
    }
  | undefined {
  const id = parseObjectId(row[`${prefix}._id`]);
  const email = row[`${prefix}.email`];

  if (!id && !email) {
    return undefined;
  }

  return {
    _id: id,
    email,
  };
}

export function buildHistoryArray(row: Record<string, string>) {
  const history = [];
  let index = 0;

  while (row[`history[${index}].status`]) {
    history.push({
      status: row[`history[${index}].status`],
      updatedAt: parseOptionalDate(row[`history[${index}].updatedAt`]),
      updatedBy: {
        _id: parseObjectId(row[`history[${index}].updatedBy._id`]),
        email: row[`history[${index}].updatedBy.email`],
      },
    });
    index++;
  }

  return history;
}
