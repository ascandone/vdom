// Repros for known bugs in src/virtual-dom.js.
// Each test asserts the CORRECT behavior and is marked `test.fails`, so it
// passes today (the bug reproduces). When a bug is fixed, its test starts
// failing; then drop `.fails` from that test.
import { test, expect } from "vitest";
import { Vdom } from "./virtual-dom";
import jsx from "./jsx";

test.fails("appending several trailing children keeps their order", () => {
  const root = document.createElement("div");
  const vdom = new Vdom(root);

  vdom.render(jsx("ul", null, jsx("li", null, "A")));
  vdom.render(
    jsx(
      "ul",
      null,
      jsx("li", null, "A"),
      jsx("li", null, "B"),
      jsx("li", null, "C")
    )
  );

  expect(root.innerHTML).toBe("<ul><li>A</li><li>B</li><li>C</li></ul>");
});

test.fails("ondelete runs when a node is replaced by a different tag", () => {
  const root = document.createElement("div");
  const vdom = new Vdom(root);
  const calls = [];

  vdom.render(jsx("div", { ondelete: () => calls.push("div") }, "text"));
  vdom.render(jsx("p", null, "text"));

  expect(calls).toEqual(["div"]);
});

test.fails("ondelete runs for descendants of a removed node", () => {
  const root = document.createElement("div");
  const vdom = new Vdom(root);
  const calls = [];

  vdom.render(
    jsx(
      "div",
      null,
      jsx(
        "section",
        { ondelete: () => calls.push("section") },
        jsx("span", { ondelete: () => calls.push("span") }, "child")
      )
    )
  );
  vdom.render(jsx("div", null));

  expect(calls).toEqual(["section", "span"]);
});

test.fails("a DOM property removed from props is reset", () => {
  const root = document.createElement("div");
  const vdom = new Vdom(root);

  vdom.render(jsx("input", { value: "x" }));
  vdom.render(jsx("input", null));

  expect(root.firstChild.value).toBe("");
});
