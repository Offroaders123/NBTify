import { SnbtColorSheet, getColorsFromSheet } from "./color.js";
import { NBTData } from "./format.js";
import { TAG, isTag, getTagType } from "./tag.js";

import type { Tag, RootTag, RootTagLike, ByteTag, BooleanTag, ShortTag, IntTag, LongTag, FloatTag, DoubleTag, ByteArrayTag, StringTag, ListTag, CompoundTag, IntArrayTag, LongArrayTag } from "./tag.js";

export interface StringifyOptions {
  space?: string | number;
  pretty?: boolean;
  colored?: boolean;
  colorFormat?: SnbtColorFormat;
  colorSheet?: SnbtColorSheet;
}

export enum SnbtColorFormat {
  HTML = "html",
  MINECRAFT = "minecraft",
  TERMINAL = "terminal"
}

Object.freeze(SnbtColorFormat);

/**
 * Converts an NBT object into an SNBT string.
*/
export function stringify<T extends RootTagLike = RootTag>(data: T | NBTData<T>, options?: StringifyOptions): string;
export function stringify<T extends RootTagLike = RootTag>(data: T | NBTData<T>, { space = "", pretty = undefined, colored = false, colorFormat = SnbtColorFormat.HTML, colorSheet = {} }: StringifyOptions = {}): string {
  if (data instanceof NBTData) {
    data = data.data;
  }

  if (typeof data !== "object" || data === null) {
    data satisfies never;
    throw new TypeError("First parameter must be an object or array");
  }
  if (typeof space !== "string" && typeof space !== "number") {
    space satisfies never;
    throw new TypeError("Space option must be a string or number");
  }
  if (typeof pretty !== "boolean" && typeof pretty !== "undefined" || pretty === null) {
    pretty satisfies never;
    throw new TypeError("Pretty option must be a boolean");
  }
  if (typeof colored !== "boolean" || colored === null) {
    colored satisfies never;
    throw new TypeError("Colored option must be a boolean");
  }

  pretty = pretty === undefined ? (space !== 0 && space !== "" ? true : false) : pretty;
  space = typeof space === "number" ? " ".repeat(space === 0 && pretty === true ? 2 : space) : (space === "" && pretty === true ? "  " : space);
  const level = 1;

  const stringified = stringifyRoot(data as RootTag, space, pretty, colored, colorFormat, colorSheet, level);

  if (colored) {
    const colors = getColorsFromSheet(colorSheet)[colorFormat];
    if (colorFormat === SnbtColorFormat.HTML) {
      const openTag = `<pre style="color:${colors.punctuation.substring(18, 25)};font-family:inherit;font-size:inherit;">`;
      return `${openTag}${stringified}</pre>`;
    }
    return `${colors.punctuation}${stringified}${RESETS[colorFormat]}`;
  }

  return stringified;
}

function stringifyRoot(value: RootTag, space: string, pretty: boolean, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet, level: number): string {
  const type: TAG = getTagType(value);
  if (type !== TAG.LIST && type !== TAG.COMPOUND) {
    throw new TypeError("Encountered unexpected Root tag type, must be either a List or Compound tag");
  }

  return stringifyTag(value, space, pretty, colored, colorFormat, colorSheet, level);
}

function stringifyTag(value: Tag, space: string, pretty: boolean, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet, level: number): string {
  const type: TAG = getTagType(value);
  switch (type) {
    case TAG.BYTE: return stringifyByte(value as ByteTag | BooleanTag, colored, colorFormat, colorSheet);
    case TAG.SHORT: return stringifyShort(value as ShortTag, colored, colorFormat, colorSheet);
    case TAG.INT: return stringifyInt(value as IntTag, colored, colorFormat, colorSheet);
    case TAG.LONG: return stringifyLong(value as LongTag, colored, colorFormat, colorSheet);
    case TAG.FLOAT: return stringifyFloat(value as FloatTag, colored, colorFormat, colorSheet);
    case TAG.DOUBLE: return stringifyDouble(value as DoubleTag, colored, colorFormat, colorSheet);
    case TAG.BYTE_ARRAY: return stringifyByteArray(value as ByteArrayTag, space, colored, colorFormat, colorSheet);
    case TAG.STRING: return stringifyString(value as StringTag, colored, colorFormat, colorSheet);
    case TAG.LIST: return stringifyList(value as ListTag<Tag>, space, pretty, colored, colorFormat, colorSheet, level);
    case TAG.COMPOUND: return stringifyCompound(value as CompoundTag, space, pretty, colored, colorFormat, colorSheet, level);
    case TAG.INT_ARRAY: return stringifyIntArray(value as IntArrayTag, space, colored, colorFormat, colorSheet);
    case TAG.LONG_ARRAY: return stringifyLongArray(value as LongArrayTag, space, colored, colorFormat, colorSheet);
    default: throw new Error(`Encountered unsupported tag type '${type}'`);
  }
}

function stringifyByte(value: number | ByteTag | BooleanTag, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet): string {
  return colored
    ? colorizeNumber(colorFormat, colorSheet, (typeof value === "boolean" ? (value ? 1 : 0) : value.valueOf()), "b")
    : (typeof value === "boolean" ? `${value ? 1 : 0}b` : `${value.valueOf()}b`);
}

function stringifyShort(value: number | ShortTag, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet): string {
  return colored ? colorizeNumber(colorFormat, colorSheet, value.valueOf(), "s") : `${value.valueOf()}s`;
}

function stringifyInt(value: number | IntTag, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet): string {
  return colored ? colorizeNumber(colorFormat, colorSheet, value.valueOf()) : `${value.valueOf()}`;
}

function stringifyLong(value: LongTag, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet): string {
  return colored ? colorizeNumber(colorFormat, colorSheet, value, "L") : `${value}L`;
}

function stringifyFloat(value: number | FloatTag, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet): string {
  return colored
    ? colorizeNumber(colorFormat, colorSheet, `${value.valueOf()}${Number.isInteger(value.valueOf()) && !String(value.valueOf()).includes("e") ? ".0" : ""}`, "f")
    : `${value.valueOf()}${Number.isInteger(value.valueOf()) && !String(value.valueOf()).includes("e") ? ".0" : ""}f`;
}

function stringifyDouble(value: DoubleTag, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet): string {
  return colored
    ? colorizeNumber(colorFormat, colorSheet, `${value}${!Number.isInteger(value) || value.toExponential() === value.toString() ? "" : ".0"}`, "d")
    : `${value}${!Number.isInteger(value) || value.toExponential() === value.toString() ? "" : ".0"}d`;
}

function stringifyByteArray(value: ByteArrayTag, space: string, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet): string {
  const fancy = (space !== "");
  const prefix = colored ? colorizeTypeIndicator(colorFormat, colorSheet, "B") : "B";
  return `[${prefix};${fancy ? " " : ""}${[...value].map(entry => stringifyByte(entry, colored, colorFormat, colorSheet)).join(`,${fancy ? " " : ""}`) satisfies string}]`;
}

function stringifyString(value: StringTag, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet, isKey: boolean = false): string {
  const singleQuoteString: string = escapeString(value.replace(/['\\]/g, character => `\\${character}`));
  const doubleQuoteString: string = escapeString(value.replace(/["\\]/g, character => `\\${character}`));

  let quote: string = '"';
  let quotedString: string = doubleQuoteString;

  if (singleQuoteString.length < doubleQuoteString.length) {
    quote = "'";
    quotedString = singleQuoteString;
  }

  return colored
    ? `${quote}${colorizeQuotedKeyOrString(colorFormat, colorSheet, quotedString, isKey)}${quote}`
    : `${quote}${quotedString}${quote}`;
}

function escapeString(value: StringTag): string {
  return value
    .replaceAll("\0", "\\0")
    .replaceAll("\b", "\\b")
    .replaceAll("\f", "\\f")
    .replaceAll("\n", "\\n")
    .replaceAll("\r", "\\r")
    .replaceAll("\t", "\\t");
}

function stringifyList(value: ListTag<Tag>, space: string, pretty: boolean, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet, level: number): string {
  value = value.filter(isTag);
  const fancy: boolean = pretty;
  const type: TAG = (value[0] !== undefined) ? getTagType(value[0]) : TAG.END;
  const isIndentedList: boolean = fancy && new Set<TAG>([TAG.BYTE_ARRAY, TAG.LIST, TAG.COMPOUND, TAG.INT_ARRAY, TAG.LONG_ARRAY]).has(type);
  return `[${value.map(entry => `${isIndentedList ? `\n${space.repeat(level)}` : ""}${(() => {
    if (getTagType(entry) !== type) {
      throw new TypeError("Encountered unexpected item type in array, all tags in a List tag must be of the same type");
    }
    const result: string = stringifyTag(entry, space, pretty, colored, colorFormat, colorSheet, level + 1);
    return result;
  })() satisfies string}`).join(`,${space !== "" && !isIndentedList ? " " : ""}`)}${isIndentedList ? `\n${space.repeat(level - 1)}` : ""}]`;
}

function stringifyCompound(value: CompoundTag, space: string, pretty: boolean, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet, level: number): string {
  const fancy: boolean = pretty;
  return `{${Object.entries(value).filter((entry): entry is [string, Tag] => isTag(entry[1])).map(([key, value]) => `${fancy ? `\n${(space satisfies string).repeat(level)}` : ""}${/^[0-9a-z_\-.+]+$/i.test(key) ? (colored ? colorizeKey(colorFormat, colorSheet, key) : key) : stringifyString(key, colored, colorFormat, colorSheet, true)}:${space !== "" ? " " : ""}${(() => {
    const result: string = stringifyTag(value, space, pretty, colored, colorFormat, colorSheet, level + 1);
    return result;
  })() satisfies string}`).join(`,${space !== "" ? " " : ""}`)}${fancy && Object.keys(value).length !== 0 ? `\n${space.repeat(level - 1)}` : ""}}`;
}

function stringifyIntArray(value: IntArrayTag, space: string, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet): string {
  const fancy = (space !== "");
  const prefix = colored ? colorizeTypeIndicator(colorFormat, colorSheet, "I") : "I";
  return `[${prefix};${fancy ? " " : ""}${[...value].map(entry => stringifyInt(entry, colored, colorFormat, colorSheet)).join(`,${fancy ? " " : ""}`) satisfies string}]`;
}

function stringifyLongArray(value: LongArrayTag, space: string, colored: boolean, colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet): string {
  const fancy = (space !== "");
  const prefix = colored ? colorizeTypeIndicator(colorFormat, colorSheet, "L") : "L";
  return `[${prefix};${fancy ? " " : ""}${[...value].map(entry => stringifyLong(entry, colored, colorFormat, colorSheet)).join(`,${fancy ? " " : ""}`) satisfies string}]`;
}

// SNBT Coloring Helpers

const RESETS = {
  html: "</span>",
  minecraft: "§r",
  terminal: "\x1b[0m"
};

enum SnbtColorType {
  PUNCTUATION = "punctuation",
  KEY = "key",
  STRING = "string",
  NUMBER = "number",
  TYPE_INDICATOR = "type_indicator"
}

Object.freeze(SnbtColorType);

function colorizeKey(colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet, value: string): string {
  return colorize(colorFormat, SnbtColorType.KEY, colorSheet, value);
}

function colorizeQuotedKeyOrString(colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet, value: string, isQuotedKey: boolean): string {
  return colorize(colorFormat, isQuotedKey ? SnbtColorType.KEY : SnbtColorType.STRING, colorSheet, value);
}

function colorizeNumber(colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet, value: string | number | bigint, suffix?: string): string {
  return colorize(colorFormat, SnbtColorType.NUMBER, colorSheet, value, suffix);
}

function colorizeTypeIndicator(colorFormat: SnbtColorFormat, colorSheet: SnbtColorSheet, value: string): string {
  return colorize(colorFormat, SnbtColorType.TYPE_INDICATOR, colorSheet, value);
}

function colorize(colorFormat: SnbtColorFormat, colorType: SnbtColorType, colorSheet: SnbtColorSheet, value: string | number | bigint, suffix?: string): string {
  const colors = getColorsFromSheet(colorSheet);
  const punctuationColor = colorFormat === SnbtColorFormat.HTML ? RESETS[colorFormat] : colors[colorFormat].punctuation;
  const suffixColor = colors[colorFormat].type_indicator;
  const valueColor = colors[colorFormat][colorType];

  if (colorFormat === SnbtColorFormat.HTML) {
    value = escapeHTML(`${value}`);
  }

  if (suffix !== undefined) {
    return `${valueColor}${value}${punctuationColor}${suffixColor}${suffix}${punctuationColor}`;
  }
  return `${valueColor}${value}${punctuationColor}`;
}

function escapeHTML(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
