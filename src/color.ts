// SNBT ColorSheet helpers

const htmlColor = {
  black: "<span style=color:#000000;>",
  dark_blue: "<span style=color:#0000AA;>",
  dark_green: "<span style=color:#00AA00;>",
  dark_aqua: "<span style=color:#00AAAA;>",
  dark_red: "<span style=color:#AA0000;>",
  dark_purple: "<span style=color:#AA00AA;>",
  gold: "<span style=color:#FFAA00;>",
  gray: "<span style=color:#AAAAAA;>",
  dark_gray: "<span style=color:#555555;>",
  blue: "<span style=color:#5555FF;>",
  green: "<span style=color:#55FF55;>",
  aqua: "<span style=color:#55FFFF;>",
  red: "<span style=color:#FF5555;>",
  light_purple: "<span style=color:#FF55FF;>",
  yellow: "<span style=color:#FFFF55;>",
  white: "<span style=color:#FFFFFF;>"
};

const minecraftColor = {
  black: "§0",
  dark_blue: "§1",
  dark_green: "§2",
  dark_aqua: "§3",
  dark_red: "§4",
  dark_purple: "§5",
  gold: "§6",
  gray: "§7",
  dark_gray: "§8",
  blue: "§9",
  green: "§a",
  aqua: "§b",
  red: "§c",
  light_purple: "§d",
  yellow: "§e",
  white: "§f"
};

const terminalColor = {
  black: "\x1b[0;30m",
  dark_blue: "\x1b[0;34m",
  dark_green: "\x1b[0;32m",
  dark_aqua: "\x1b[0;36m",
  dark_red: "\x1b[0;31m",
  dark_purple: "\x1b[0;35m",
  gold: "\x1b[0;33m",
  gray: "\x1b[0;37m",
  dark_gray: "\x1b[0;90m",
  blue: "\x1b[0;94m",
  green: "\x1b[0;92m",
  aqua: "\x1b[0;96m",
  red: "\x1b[0;91m",
  light_purple: "\x1b[0;95m",
  yellow: "\x1b[0;93m",
  white: "\x1b[0;97m"
};

export const allColorCodes = {htmlColor, minecraftColor, terminalColor};

export enum SnbtColor {
  BLACK = "black",
  DARK_BLUE = "dark_blue",
  DARK_GREEN = "dark_green",
  DARK_AQUA = "dark_aqua",
  DARK_RED = "dark_red",
  DARK_PURPLE = "dark_purple",
  GOLD = "gold",
  GRAY = "gray",
  DARK_GRAY = "dark_gray",
  BLUE = "blue",
  GREEN = "green",
  AQUA = "aqua",
  RED = "red",
  LIGHT_PURPLE = "light_purple",
  YELLOW = "yellow",
  WHITE = "white"
};

Object.freeze(SnbtColor);

export interface SnbtColorSheet {
  punctuation?: SnbtColor,
  key?: SnbtColor,
  string?: SnbtColor,
  number?: SnbtColor,
  type_indicator?: SnbtColor
};

/**
 * Retrieves the colors for each format type based on the provided color sheet.
 *
 * @param sheet The provided color sheet specifying what colors to use.
 * @returns An object containing all the color codes for html, minecraft, and the terminal.
 */
export function getColorsFromSheet(sheet: SnbtColorSheet) {
  const html = {
    punctuation: htmlColor[sheet.punctuation ?? "white"],
    key: htmlColor[sheet.key ?? "aqua"],
    string: htmlColor[sheet.string ?? "green"],
    number: htmlColor[sheet.number ?? "gold"],
    type_indicator: htmlColor[sheet.type_indicator ?? "red"]
  };

  const minecraft = {
    punctuation: minecraftColor[sheet.punctuation ?? "white"],
    key: minecraftColor[sheet.key ?? "aqua"],
    string: minecraftColor[sheet.string ?? "green"],
    number: minecraftColor[sheet.number ?? "gold"],
    type_indicator: minecraftColor[sheet.type_indicator ?? "red"]
  };

  const terminal = {
    punctuation: terminalColor[sheet.punctuation ?? "white"],
    key: terminalColor[sheet.key ?? "blue"],
    string: terminalColor[sheet.string ?? "green"],
    number: terminalColor[sheet.number ?? "gold"],
    type_indicator: terminalColor[sheet.type_indicator ?? "red"]
  };

  return { html, minecraft, terminal };
}
