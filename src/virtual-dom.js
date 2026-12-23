const lastVdoms = new WeakMap();

const specialprops = ["oncreate", "ondelete"];

export class Vdom {
  constructor(node) {
    this._root = node;
  }

  static _newNode(vdom) {
    if (typeof vdom === "string") {
      const strNode = document.createTextNode(vdom);
      return strNode;
    } else {
      const node = document.createElement(vdom.nodeName);

      for (const propName in vdom.props) {
        if (specialprops.includes(propName)) {
          continue;
        }

        // ##PATCH
        node[propName] = vdom.props[propName] ?? "";
      }

      for (const vchild of vdom.children) {
        const child = Vdom._newNode(vchild);
        node.appendChild(child);
      }

      if (vdom.props.oncreate) {
        vdom.props?.oncreate();
      }

      return node;
    }
  }

  // pre: lastVdom.nodeName === newVdom.nodeName
  _renderDiff(nodeParent, index, lastVdom, newVdom) {
    const node = nodeParent.childNodes[index];
    for (const propName in newVdom.props) {
      // ##PATCH
      const isInputValue = propName === "value" || propName === "checked";
      const currentValue = isInputValue
        ? node[propName]
        : lastVdom.props[propName];
      if (currentValue !== newVdom.props[propName]) {
        node[propName] = newVdom.props[propName];
      }
    }

    for (const propName in lastVdom.props) {
      // ##PATCH
      if (!(propName in newVdom.props)) {
        if (Object.hasOwn(node, propName)) {
          delete node[propName];
        } else {
          node[propName] = "";
        }
      }
    }

    const longestIndex = Math.max(
      lastVdom.children.length,
      newVdom.children.length,
    );

    for (let subIndex = 0; subIndex < longestIndex; subIndex++) {
      this._renderRec(
        node,
        Math.min(subIndex, newVdom.children.length),
        lastVdom.children[subIndex],
        newVdom.children[subIndex],
      );
    }
  }

  _renderRec(nodeParent, index, lastVdom, newVdom) {
    if (lastVdom === newVdom) {
      return;
    }

    // Creating new node
    if (lastVdom === undefined && newVdom !== undefined) {
      const node = Vdom._newNode(newVdom);
      nodeParent.appendChild(node);
    } else if (lastVdom !== undefined && newVdom === undefined) {
      if (typeof lastVdom !== "string") {
        lastVdom.props.ondelete?.();
      }

      nodeParent.removeChild(nodeParent.childNodes[index]);
    } else if (lastVdom !== undefined && newVdom !== undefined) {
      if (
        typeof newVdom === "string" ||
        typeof lastVdom === "string" ||
        lastVdom.nodeName !== newVdom.nodeName
      ) {
        const node = Vdom._newNode(newVdom);
        nodeParent.childNodes[index].replaceWith(node);
        if (typeof lastVdom !== "string") {
          lastVdom.props.ondelete?.();
        }
      } else {
        this._renderDiff(nodeParent, index, lastVdom, newVdom);
      }
    }
  }

  render(newVdom) {
    const lastVdom = lastVdoms.get(this._root);
    this._renderRec(this._root, 0, lastVdom, newVdom);
    lastVdoms.set(this._root, newVdom);
  }
}
