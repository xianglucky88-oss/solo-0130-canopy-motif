export function element(tag, text, parent) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  parent?.append(node);
  return node;
}

export function field(form, label, name, type, value, attributes = {}) {
  const labelNode = element('label', label, form);
  const input = element('input', undefined, labelNode);
  Object.assign(input, { name, type, value, ...attributes });
  return input;
}

export function choice(form, label, name, options, value) {
  const select = element('select', undefined, element('label', label, form));
  select.name = name;
  for (const [key, text] of options) element('option', text, select).value = key;
  select.value = value;
  return select;
}

export function table(parent, headings, rows) {
  const list = element('table', undefined, parent);
  const columns = element('tr', undefined, element('thead', undefined, list));
  for (const heading of headings) element('th', heading, columns).scope = 'col';
  const body = element('tbody', undefined, list);
  return rows.map(cells => {
    const row = element('tr', undefined, body);
    for (const cell of cells) element('td', String(cell), row);
    return row;
  });
}
