import { test, expect, describe, vi } from "vitest";
import { Vdom } from "./virtual-dom";
/** @jsx jsx */
import jsx from "./jsx";

describe("initial render", () => {
  test("text nodes", () => {
    const root = document.createElement("div");
    const vdom = new Vdom(root);

    vdom.render("hello");
    expect(root.firstChild.textContent).toBe("hello");
  });

  test("simple div", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);

    vdom.render(<div></div>);

    expect(root.firstChild.nodeName).toEqual("DIV");
  });

  test("simple div with number property", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);

    vdom.render(<div x={42}></div>);

    expect(root.firstChild["x"]).toEqual(42);
  });

  test("simple div with id attribute", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);

    vdom.render(<div id="my-id"></div>);

    expect(root.firstChild.getAttribute("id")).toEqual("my-id");
  });

  test("simple div with text children", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);

    vdom.render(<div>hello</div>);

    expect(root.firstChild.childNodes[0].textContent).toEqual("hello");
  });

  test("simple div with two children", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);

    vdom.render(
      <div>
        <button></button>
        <hr />
      </div>,
    );

    expect(root.firstChild.childNodes[0].nodeName).toEqual("BUTTON");
    expect(root.firstChild.childNodes[1].nodeName).toEqual("HR");
  });

  test("simple div double nested child", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);

    vdom.render(
      <div>
        <button>
          <hr />
        </button>
      </div>,
    );

    expect(root.firstChild.firstChild.firstChild.nodeName).toEqual("HR");
  });

  test("simple div with mixed text and child", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);

    vdom.render(
      <div>
        <hr />
        hello
      </div>,
    );

    expect(root.firstChild.firstChild.nodeName).toEqual("HR");
    expect(root.firstChild.childNodes[1].textContent).toEqual("hello");
  });

  test("simple div with child with properties", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);

    vdom.render(
      <div>
        <button x={42}></button>
      </div>,
    );

    expect(root.firstChild.childNodes[0].x).toEqual(42);
  });
});

describe("subsequent renders", () => {
  test("different string nodes", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render("first");
    vdom.render("second");

    expect(root.firstChild.textContent).toBe("second");
  });

  test("from regular node to string node", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<div>hello world</div>);
    vdom.render("second");

    expect(root.firstChild.textContent).toBe("second");
  });

  test("same node, new property", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<div></div>);
    vdom.render(<div x={42}></div>);

    expect(root.firstChild.x).toEqual(42);
  });

  test("same node, removed property", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<div x={42}></div>);
    vdom.render(<div></div>);

    expect("x" in root.firstChild).toBeFalsy();
  });

  test("same node, different property value", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<div x={42}></div>);
    vdom.render(<div x={43}></div>);
    vdom.render(<div x={44}></div>);

    expect(root.firstChild.x).toEqual(44);
  });

  test("from text node to regular node", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render("first");
    vdom.render(<div x={43}></div>);

    expect(root.firstChild.nodeName).toEqual("DIV");
    expect(root.firstChild.x).toEqual(43);
  });

  test("two different nodes", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<div x={100}></div>);
    vdom.render(<button y={200}></button>);

    expect(root.firstChild.nodeName).toEqual("BUTTON");
    expect("x" in root.firstChild).toBeFalsy();
    expect(root.firstChild.y).toEqual(200);
  });
});

describe("diffing children", () => {
  test("removing the only child", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(
      <ul>
        <li>first child</li>
      </ul>,
    );

    vdom.render(<ul></ul>);

    expect(root.firstChild.childNodes.length).toEqual(0);
  });

  test("removing two children", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(
      <ul>
        <li>first child</li>
        <li>second child</li>
      </ul>,
    );

    vdom.render(<ul></ul>);

    expect(root.firstChild.childNodes.length).toEqual(0);
  });

  test("removing a middle child", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(
      <ul>
        <li id="0">first child</li>
        <li id="1">second child</li>
        <li id="2">third child</li>
      </ul>,
    );

    vdom.render(
      <ul>
        <li id="0">first child</li>
        <li id="2">third child</li>
      </ul>,
    );

    expect(root.firstChild.childNodes.length).toEqual(2);
    expect(root.firstChild.childNodes[0].id).toEqual("0");
    expect(root.firstChild.childNodes[1].id).toEqual("2");
  });
});

describe("event listeners", () => {
  test("click on btn", () => {
    const root = document.createElement("div");

    const onClick = vi.fn();

    const vdom = new Vdom(root);
    vdom.render(<button onclick={onClick}></button>);
    root.firstChild.click();

    expect(onClick).toBeCalledTimes(1);
  });

  test("click on btn (subsequent renders)", () => {
    const root = document.createElement("div");

    const onClick = vi.fn();
    const onClick2 = vi.fn();

    const vdom = new Vdom(root);
    vdom.render(<button onclick={onClick}></button>);
    vdom.render(<button onclick={onClick2}></button>);

    root.firstChild.click();
    expect(onClick).toBeCalledTimes(0);
    expect(onClick2).toBeCalledTimes(1);
  });
});

describe("lifcycle callbacks", () => {
  test("oncreate", () => {
    const root = document.createElement("div");

    const oncreate = vi.fn();

    const vdom = new Vdom(root);
    vdom.render(<div></div>);
    vdom.render(
      <div>
        <div oncreate={oncreate}></div>
      </div>,
    );

    expect(oncreate).toBeCalledTimes(1);
  });

  test("ondelete", () => {
    const root = document.createElement("div");

    const ondelete = vi.fn();

    const vdom = new Vdom(root);
    vdom.render(
      <div>
        <div ondelete={ondelete}></div>
      </div>,
    );
    vdom.render(<div></div>);

    expect(ondelete).toBeCalledTimes(1);
  });
});

// Each test asserts the CORRECT behavior and is marked `test.fails`, so it
// passes while the bug exists. Once a bug is fixed its test turns red: drop
// `.fails` to keep it as a regression test.
describe("known bugs", () => {
  test("appending many children keeps their order", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<ul></ul>);
    vdom.render(
      <ul>
        <li>a</li>
        <li>b</li>
      </ul>,
    );

    expect(root.textContent).toEqual("ab");
  });

  test("removing a text child", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<div>hello</div>);
    vdom.render(<div></div>);

    expect(root.textContent).toEqual("");
  });

  test("component returning null at the root", () => {
    const root = document.createElement("div");

    const Empty = () => null;

    const vdom = new Vdom(root);
    vdom.render(<Empty />);

    expect(root.textContent).toEqual("");
  });

  test("updating from a component that returned null", () => {
    const root = document.createElement("div");

    const Empty = () => null;

    const vdom = new Vdom(root);
    vdom.render(<Empty />);
    vdom.render(<div>hello</div>);

    expect(root.textContent).toEqual("hello");
  });

  test.fails("updating when the root already had content", () => {
    const root = document.createElement("div");
    root.innerHTML = "<p>loading</p>";

    const vdom = new Vdom(root);
    vdom.render(<div>first</div>);
    vdom.render(<div>second</div>);

    expect(root.lastChild.textContent).toEqual("second");
  });

  test("removing a built-in property resets it", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<div className="cls"></div>);
    vdom.render(<div></div>);

    expect(root.firstChild.className).toEqual("");
  });

  test("removing an event listener", () => {
    const root = document.createElement("div");

    const onClick = vi.fn();

    const vdom = new Vdom(root);
    vdom.render(<button onclick={onClick}></button>);
    vdom.render(<button></button>);
    root.firstChild.click();

    expect(onClick).toBeCalledTimes(0);
  });

  test.fails("select value is applied on initial render", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(
      <select value="b">
        <option value="a"></option>
        <option value="b"></option>
      </select>,
    );

    expect(root.firstChild.value).toEqual("b");
  });

  test.fails("select value is applied when its option is added", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(
      <select value="a">
        <option value="a"></option>
      </select>,
    );
    vdom.render(
      <select value="b">
        <option value="a"></option>
        <option value="b"></option>
      </select>,
    );

    expect(root.firstChild.value).toEqual("b");
  });

  test("undefined property is not stringified", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<div className={undefined}></div>);

    expect(root.firstChild.className).toEqual("");
  });

  test.fails("updating a property to undefined resets it", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<div className="cls"></div>);
    vdom.render(<div className={undefined}></div>);

    expect(root.firstChild.className).toEqual("");
  });

  test("input value is restored after the user typed", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<input value="state" />);
    root.firstChild.value = "typed";
    vdom.render(<input value="state" />);

    expect(root.firstChild.value).toEqual("state");
  });

  test("input value is cleared after the user typed", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<input value="" />);
    root.firstChild.value = "typed";
    vdom.render(<input value="" />);

    expect(root.firstChild.value).toEqual("");
  });

  test("ondelete is called when the node is replaced", () => {
    const root = document.createElement("div");

    const ondelete = vi.fn();

    const vdom = new Vdom(root);
    vdom.render(<div ondelete={ondelete}></div>);
    vdom.render(<p></p>);

    expect(ondelete).toBeCalledTimes(1);
  });

  test.fails("ondelete is called before the node is replaced", () => {
    const root = document.createElement("div");

    let nodeName;

    const vdom = new Vdom(root);
    vdom.render(
      <div ondelete={() => (nodeName = root.firstChild.nodeName)}></div>,
    );
    vdom.render(<p></p>);

    expect(nodeName).toEqual("DIV");
  });

  test.fails("ondelete is called on descendants of a removed node", () => {
    const root = document.createElement("div");

    const ondelete = vi.fn();

    const vdom = new Vdom(root);
    vdom.render(
      <div>
        <section>
          <span ondelete={ondelete}></span>
        </section>
      </div>,
    );
    vdom.render(<div></div>);

    expect(ondelete).toBeCalledTimes(1);
  });

  test.fails("ondelete is called on descendants of a replaced node", () => {
    const root = document.createElement("div");

    const ondelete = vi.fn();

    const vdom = new Vdom(root);
    vdom.render(
      <section>
        <span ondelete={ondelete}></span>
      </section>,
    );
    vdom.render(<p></p>);

    expect(ondelete).toBeCalledTimes(1);
  });

  test.fails("oncreate is called after the node is attached", () => {
    const root = document.createElement("div");

    let attached;

    const vdom = new Vdom(root);
    vdom.render(<div oncreate={() => (attached = root.hasChildNodes())}></div>);

    expect(attached).toEqual(true);
  });

  test.fails("rendering from inside oncreate", () => {
    const root = document.createElement("div");

    const vdom = new Vdom(root);
    vdom.render(<div oncreate={() => vdom.render(<div>second</div>)}></div>);

    expect(root.childNodes.length).toEqual(1);
    expect(root.textContent).toEqual("second");
  });
});
