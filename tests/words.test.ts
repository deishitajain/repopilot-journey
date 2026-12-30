import { expect, test } from "vitest";
import { readParts } from "@/lib/parts";
import { parseRepoUrl } from "@/lib/repo-url";
import { purpose, test as inWords, unmark } from "@/lib/words";

test.each([
  ["!name || !email || !password", "`name`, `email` or `password` is empty"],
  ["user && (await bcrypt.compare(a, b))", "`user` has a value and the password is right"],
  ["items.length === 0", "`items` is empty"],
  ["a > 3", "`a` is more than 3"],
  ["x is not None", "`x` exists"],
])("puts the condition %s into words", (code, words) => {
  expect(inWords(code)).toBe(words);
});

test("says what a name says", () => {
  expect(purpose("deleteGoal")).toBe("Removes the goal.");
  expect(purpose("connectDB")).toBe("Connects to the database.");
  expect(purpose("GET /users")).toBeUndefined();
});

test("accepts GitHub addresses only", () => {
  expect(parseRepoUrl("owner/name")).toMatchObject({ ok: true, slug: "owner/name" });
  expect(parseRepoUrl("https://github.com/owner/name.git").ok).toBe(true);
  expect(parseRepoUrl("https://example.com/owner/name").ok).toBe(false);
  expect(parseRepoUrl("javascript:alert(1)").ok).toBe(false);
});

const told = (path: string, code: string) =>
  [...readParts(new Map([[path, code]])).parts.values()].flatMap((p) => p.steps.map(unmark));

test.each([
  [
    "a.py",
    "def f(items):\n    for x in items:\n        print(x)\n    return len(items)\n",
    "For each `x` in `items`, prints `x`.",
  ],
  [
    "a.go",
    "package a\nfunc F(n int) int {\n\tif n > 3 {\n\t\treturn 1\n\t}\n\treturn n\n}\n",
    "If `n` is more than 3, gives back `1`.",
  ],
  [
    "A.java",
    "class A {\n  int f(int n) {\n    n += 2;\n    return n;\n  }\n}\n",
    "Adds `2` to `n`.",
  ],
  [
    "a.rs",
    "fn f(n: i32) -> i32 {\n    if n > 3 {\n        return 1;\n    }\n    n\n}\n",
    "If `n` is more than 3, gives back `1`.",
  ],
  [
    "a.cpp",
    "int main() {\n  int n;\n  cin >> n;\n  return 0;\n}\n",
    "Reads `n`, which the person types.",
  ],
  [
    "a.php",
    "<?php\nfunction f($n) {\n  if ($n > 3) {\n    return 1;\n  }\n  return $n;\n}\n",
    "If `$n` is more than 3, gives back `1`.",
  ],
  [
    "a.js",
    "function f(user) {\n  if (!user) throw new Error('No one is here');\n  return user;\n}\n",
    "If `user` is empty or false, stops with the error “No one is here”.",
  ],
])("explains %s", (path, code, step) => {
  expect(told(path, code)).toContain(step);
});
