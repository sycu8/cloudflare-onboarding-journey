import { defaultTreeAdapter as html, parseFragment, serialize, type DefaultTreeAdapterMap } from 'parse5';

type Element = DefaultTreeAdapterMap['element'];
type Parent = DefaultTreeAdapterMap['parentNode'];
const elements = (node: Parent) => node.childNodes.filter(html.isElementNode);

// Transform trusted, static lesson markup during the Astro build. Mobile labels
// come from the actual column headers, including their language variants.
export function readingTables(markup: string) {
  if (!markup.includes('<table')) return markup;
  const fragment = parseFragment(markup);
  function visit(parent: Parent) {
    for (const table of elements(parent)) {
      if (table.tagName !== 'table') {
        visit(table);
        continue;
      }
      const head = elements(table).find((el) => el.tagName === 'thead');
      const headers = head && elements(head)[0] ? elements(elements(head)[0]) : [];
      const labels = headers.map((header) => {
        scope(header, 'col');
        return serialize(header).trim();
      });
      // Some imported two-column lists have an entirely empty header row.
      if (head && !labels.some(Boolean)) html.detachNode(head);
      for (const body of elements(table).filter((el) => el.tagName === 'tbody')) {
        for (const row of elements(body)) {
          elements(row).forEach((cell, index) => {
            if (!index) {
              cell.tagName = cell.nodeName = 'th';
              scope(cell, 'row');
            } else if (labels[index]) {
              const label = html.createElement('span', cell.namespaceURI, [
                { name: 'class', value: 'plan-label' },
                { name: 'aria-hidden', value: 'true' },
              ]);
              for (const node of parseFragment(labels[index]).childNodes) html.appendChild(label, node);
              if (cell.childNodes.length) html.insertBefore(cell, label, cell.childNodes[0]);
              else html.appendChild(cell, label);
            }
          });
        }
      }
      const frame = html.createElement('div', table.namespaceURI, [{ name: 'class', value: 'table-frame' }]);
      html.insertBefore(parent, frame, table);
      html.detachNode(table);
      html.appendChild(frame, table);
    }
  }
  visit(fragment);
  return serialize(fragment);
}

function scope(cell: Element, value: string) {
  if (!cell.attrs.some((attr) => attr.name === 'scope')) cell.attrs.push({ name: 'scope', value });
}
