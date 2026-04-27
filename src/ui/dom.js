export const queryRequired = (selector, root = document) => {
  const element = root.querySelector(selector);
  if (!element) {
    throw new Error(`Required element not found: ${selector}`);
  }
  return element;
};

export const queryAll = (selector, root = document) => {
  return Array.from(root.querySelectorAll(selector));
};

export const createElement = (tagName, { className, attrs, text, children } = {}) => {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null) continue;
      element.setAttribute(key, String(value));
    }
  }
  if (children) {
    for (const child of children) element.appendChild(child);
  }
  return element;
};

export const setBindingText = (root, bindingName, value) => {
  const target = root.querySelector(`[data-bind="${bindingName}"]`);
  if (target) target.textContent = value;
};
