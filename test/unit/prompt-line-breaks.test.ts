import { describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => import("./helpers/rn-mock"));
vi.mock("@getpaseo/plugin/client/ui", () => ({ Icon: () => null, copyText: vi.fn(async () => true) }));
vi.mock("@getpaseo/plugin/client", () => ({ usePaseo: () => null, useRpc: () => vi.fn(), useSettings: () => ({ data: undefined }) }));

const { promptLineBreaks } = await import("../../client/components/user-message");
const { Lexer } = await import("../../client/vendor/marked");
const { LEXER_OPTIONS } = await import("../../client/components/markdown/lex");

const types = (text: string) => Lexer.lex(promptLineBreaks(text), LEXER_OPTIONS).map((token) => token.type).filter((type) => type !== "space");

describe("a prompt's line breaks in the Markdown bubble", () => {
  it("keeps each typed line on its own line", () => {
    const [paragraph] = Lexer.lex(promptLineBreaks("step one\nstep two"), LEXER_OPTIONS);
    expect((paragraph as { tokens: { type: string }[] }).tokens.map((token) => token.type)).toEqual(["text", "br", "text"]);
  });

  it("leaves fenced code, blank lines and single lines as written", () => {
    expect(promptLineBreaks("a\n```\nx\ny\n```\nb")).toBe("a\n```\nx\ny\n```\nb");
    expect(promptLineBreaks("a\n\nb")).toBe("a\n\nb");
    expect(promptLineBreaks("one line")).toBe("one line");
  });

  it("keeps lists and tables what they were", () => {
    expect(types("- a\n- b")).toEqual(["list"]);
    expect(types("| a | b |\n| - | - |\n| 1 | 2 |")).toEqual(["table"]);
  });
});
