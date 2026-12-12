// Renders each component to HTML and checks its structure: what a screen reader gets, and
// that optional parts are left out when not given. Then checks that every class the
// components render is one Tailwind generates.

import { fileURLToPath } from "node:url";
import { compile } from "@tailwindcss/node";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { fold } from "./Combobox.js";
import * as ui from "./index.js";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Combobox,
  Input,
  Link,
  List,
  ListRow,
  Meter,
  Modal,
  NavLink,
  PageHeader,
  SegmentedControl,
  Select,
  Table,
  TableAction,
  Tag,
} from "./index.js";

const BIRDS = [
  { value: "cago", label: "Canada Goose", group: "Common", keywords: "Branta canadensis" },
  { value: "cack", label: "Cackling Goose", group: "Common", keywords: "Branta hutchinsii" },
  { value: "coha", label: "Cooper's Hawk", group: "Rare" },
];
const COMBOBOX = <Combobox id="bird" options={BIRDS} value="cack" onChange={() => {}} />;

test.each([
  ["Cooper's Hawk", "coopers hawk"],
  ["  Black-capped  Chickadee ", "black capped chickadee"],
  ["Cooper’s", "coopers"],
])("fold(%j) is %j", (text, folded) => {
  expect(fold(text)).toBe(folded);
});

test("Combobox is a closed combobox showing the chosen label, with its options grouped", () => {
  const html = renderToStaticMarkup(COMBOBOX);
  expect(html).toContain('role="combobox"');
  expect(html).toContain('aria-expanded="false"');
  expect(html).toContain('value="Cackling Goose"');
  expect(html).toMatch(/<div hidden="" [^>]*><div [^>]*role="listbox"/);
  expect(html.match(/role="group"/g)).toHaveLength(2);
  expect(html.match(/role="option"/g)).toHaveLength(3);
  expect(html).toMatch(/aria-selected="true"[^>]*>Cackling Goose</);
  expect(html).not.toContain("No matches");
});

test("Alert announces errors with role=alert and the other tones with role=status", () => {
  expect(renderToStaticMarkup(<Alert tone="error">x</Alert>)).toContain('role="alert"');
  for (const tone of ["success", "warning", "info"] as const) {
    expect(renderToStaticMarkup(<Alert tone={tone}>x</Alert>)).toContain('role="status"');
  }
});

test("Alert has a named dismiss button only when onDismiss is given", () => {
  expect(renderToStaticMarkup(<Alert>x</Alert>)).not.toContain("<button");
  const html = renderToStaticMarkup(<Alert onDismiss={() => {}}>x</Alert>);
  expect(html).toContain('aria-label="Dismiss"');
  expect(html).toMatch(/<svg aria-hidden="true"/);
  expect(html).not.toContain("×");
  expect(
    renderToStaticMarkup(
      <Alert onDismiss={() => {}} dismissLabel="Close">
        x
      </Alert>,
    ),
  ).toContain('aria-label="Close"');
});

test("Checkbox is a native checkbox inside its label", () => {
  const html = renderToStaticMarkup(<Checkbox label="Auto" defaultChecked />);
  expect(html).toMatch(/^<label [^>]*><input type="checkbox" [^>]*checked=""\/>Auto<\/label>$/);
});

test("NavLink marks only the current row as the current page", () => {
  expect(renderToStaticMarkup(<NavLink href="#a">A</NavLink>)).not.toContain("aria-current");
  expect(
    renderToStaticMarkup(
      <NavLink href="#a" current>
        A
      </NavLink>,
    ),
  ).toContain('aria-current="page"');
});

test.each([
  [0.42, "42%"],
  [1.5, "100%"],
  [-1, "0%"],
  [Number.NaN, "0%"],
])("Meter draws %s as a bar %s wide", (value, width) => {
  expect(renderToStaticMarkup(<Meter value={value} />)).toContain(`width:${width}`);
});

test("Meter is hidden from screen readers", () => {
  expect(renderToStaticMarkup(<Meter value={0.5} />)).toMatch(/^<div aria-hidden="true"/);
});

test("ListRow is a list item with its label, detail, and graphic", () => {
  const html = renderToStaticMarkup(
    <ListRow label="Question word order" detail="99% · 9 answers">
      <Meter value={0.99} />
    </ListRow>,
  );
  expect(html).toMatch(/^<li /);
  expect(html).toContain("<span>Question word order</span>");
  expect(html).toContain("99% · 9 answers");
  expect(html).toContain("width:99%");
});

test("ListRow leaves out the detail and the graphic's wrapper when they aren't given", () => {
  const html = renderToStaticMarkup(<ListRow label="Tone" />);
  expect(html).toBe(
    '<li class="py-3"><div class="flex items-baseline justify-between gap-3 text-sm"><span>Tone</span></div></li>',
  );
});

test("List keeps the page's own heading element and puts the rows in a ul", () => {
  const html = renderToStaticMarkup(
    <List heading={<h3>Grammar</h3>} description="Help text">
      <ListRow label="A" />
      <ListRow label="B" />
    </List>,
  );
  expect(html).toContain("<h3>Grammar</h3>");
  expect(html).toContain("Help text</p>");
  expect(html.match(/<li /g)).toHaveLength(2);
  expect(html).toMatch(/<ul [^>]*>(<li .*<\/li>){1}<\/ul><\/div>$/);
});

test("List with no heading or description is just the rows", () => {
  const html = renderToStaticMarkup(
    <List>
      <ListRow label="A" />
    </List>,
  );
  expect(html).not.toContain("font-semibold");
  expect(html).not.toContain("<p");
});

test("Button is a plain button unless asked to submit", () => {
  expect(renderToStaticMarkup(<Button>Next</Button>)).toMatch(/^<button type="button"/);
  expect(renderToStaticMarkup(<Button type="submit">Check</Button>)).toMatch(
    /^<button type="submit"/,
  );
});

test("Button passes native props through and adds className after its own classes", () => {
  const html = renderToStaticMarkup(
    <Button variant="outline" className="flex-1" disabled aria-label="More">
      …
    </Button>,
  );
  expect(html).toContain('disabled=""');
  expect(html).toContain('aria-label="More"');
  expect(html).toMatch(/class="[^"]*border-input[^"]* flex-1"/);
});

test("Card is a section that keeps its accessible name", () => {
  const html = renderToStaticMarkup(<Card aria-labelledby="title">Body</Card>);
  expect(html).toMatch(/^<section class="[^"]+" aria-labelledby="title">Body<\/section>$/);
});

test("SegmentedControl is one named group of radio buttons with the value checked", () => {
  const html = renderToStaticMarkup(
    <SegmentedControl
      label="Show"
      value="over-time"
      onChange={() => {}}
      options={[
        { value: "now", label: "Now" },
        { value: "over-time", label: "Over time" },
      ]}
    />,
  );
  expect(html).toMatch(/^<fieldset [^>]*><legend class="sr-only">Show<\/legend>/);
  const radios = [...html.matchAll(/<input type="radio"[^>]*>/g)].map((match) => match[0]);
  expect(radios).toHaveLength(2);
  const names = radios.map((radio) => radio.match(/name="([^"]+)"/)?.[1]);
  expect(names[0]).toBeTruthy();
  expect(names[1]).toBe(names[0]);
  expect(radios.map((radio) => radio.includes("checked"))).toEqual([false, true]);
});

test("Link is an <a> that keeps its href", () => {
  expect(renderToStaticMarkup(<Link href="#about">About</Link>)).toMatch(
    /^<a class="[^"]*underline[^"]*" href="#about">About<\/a>$/,
  );
});

test("Modal is a dialog named by its title, with a close button and a focusable body", () => {
  const html = renderToStaticMarkup(
    <Modal open onClose={() => {}} title="How it works">
      <p>Body</p>
    </Modal>,
  );
  const titleId = html.match(/<h2 id="([^"]+)"/)?.[1];
  expect(titleId).toBeTruthy();
  expect(html).toMatch(new RegExp(`^<dialog aria-labelledby="${titleId}"`));
  // The header, with the title and the close button, comes before the scrolling body.
  expect(html).toMatch(/<header [^>]*><h2 [^>]*>How it works<\/h2><button [^>]*aria-label="Close"/);
  // The X is a drawn icon, not the "×" character, which sits below the title's center.
  expect(html).toMatch(/aria-label="Close"[^>]*><svg aria-hidden="true"/);
  expect(html).not.toContain("×");
  expect(html).toMatch(/<\/header><section [^>]*tabindex="0"[^>]*><p>Body<\/p><\/section>/);
});

test("PageHeader is a header with one h1, then the description, then the actions", () => {
  const html = renderToStaticMarkup(
    <PageHeader
      title="Fluent Prior"
      description="English practice."
      actions={<Link href="#how">How it works</Link>}
    />,
  );
  expect(html).toMatch(
    /^<header [^>]*><h1 [^>]*>Fluent Prior<\/h1><p [^>]*>English practice\.<\/p><div [^>]*><a /,
  );
  expect(html.match(/<h1/g)).toHaveLength(1);
});

test("PageHeader leaves out the description and the actions row when they aren't given", () => {
  const html = renderToStaticMarkup(<PageHeader title="Title" />);
  expect(html).not.toContain("<p");
  expect(html).not.toContain("<div");
});

test("Select is a native select, with the app's class after its own", () => {
  const html = renderToStaticMarkup(
    <Select id="a" className="max-w-xs">
      <option>One</option>
    </Select>,
  );
  expect(html).toBe('<select class="ui-select max-w-xs" id="a"><option>One</option></select>');
});

test("Table has a caption when given one, and scrolls inside its own box", () => {
  const html = renderToStaticMarkup(
    <Table caption="Counts">
      <tbody />
    </Table>,
  );
  expect(html).toMatch(/^<div class="overflow-x-auto[^"]*" tabindex="0"><table /);
  expect(html).toContain(">Counts</caption>");
  expect(renderToStaticMarkup(<Table />)).not.toContain("<caption");
});

test("TableAction is a plain button", () => {
  expect(renderToStaticMarkup(<TableAction>Open</TableAction>)).toMatch(/^<button type="button"/);
});

// One rendering of every component, with each variant and optional part, for the class
// check below. A new component has to be added here: the first test fails until it is.
const SAMPLES: Record<string, ReactNode> = {
  Button: (
    <>
      <Button>Default</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost" size="icon" aria-label="Ghost" />
    </>
  ),
  Card: <Card>Body</Card>,
  Link: <Link href="#a">Link</Link>,
  List: (
    <List heading={<h3>Heading</h3>} description="Description">
      <ListRow label="Row" />
    </List>
  ),
  ListRow: (
    <ListRow label="Row" detail="Detail">
      graphic
    </ListRow>
  ),
  Meter: <Meter value={0.5} />,
  Modal: (
    <Modal open onClose={() => {}} title="Title">
      Body
    </Modal>
  ),
  PageHeader: (
    <PageHeader title="Title" description="Description" actions={<Link href="#a">Link</Link>} />
  ),
  SegmentedControl: (
    <SegmentedControl
      label="Show"
      value="a"
      onChange={() => {}}
      options={[
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ]}
    />
  ),
  Alert: (
    <>
      <Alert tone="success">Saved</Alert>
      <Alert tone="error" onDismiss={() => {}}>
        Conflict
      </Alert>
      <Alert tone="warning">Careful</Alert>
      <Alert>Info</Alert>
    </>
  ),
  Select: <Select />,
  Checkbox: <Checkbox label="Label" />,
  Combobox: COMBOBOX,
  Input: <Input />,
  NavLink: (
    <>
      <NavLink href="#a">A</NavLink>
      <NavLink href="#b" current>
        B
      </NavLink>
    </>
  ),
  Tag: (
    <>
      <Tag>Primary</Tag>
      <Tag tone="success">Success</Tag>
      <Tag tone="warning">Warning</Tag>
      <Tag tone="destructive">Destructive</Tag>
    </>
  ),
  Table: <Table caption="Caption" />,
  TableAction: <TableAction />,
};

test("the class check covers every component the package exports", () => {
  expect(Object.keys(SAMPLES).sort()).toEqual(Object.keys(ui).sort());
});

// An app can't catch a mistyped class inside a package: Tailwind skips names it doesn't
// know, and the style is silently missing.
test("every class the components render is one Tailwind generates", async () => {
  const html = renderToStaticMarkup(Object.values(SAMPLES));
  const classes = [
    ...new Set(
      [...html.matchAll(/class="([^"]+)"/g)].flatMap((match) =>
        match[1]?.replaceAll("&amp;", "&").split(" "),
      ),
    ),
  ].filter((name) => name !== undefined);
  expect(classes.length).toBeGreaterThan(20);
  const compiler = await compile('@import "tailwindcss";\n@import "./theme.css";', {
    base: fileURLToPath(new URL("..", import.meta.url)),
    onDependency: () => {},
  });
  const css = compiler.build(classes);
  // As in a CSS selector: every character but letters, digits, _ and - gets a backslash, so
  // arbitrary values like w-[calc(100%-2rem)] are found too.
  const escaped = (name: string) => name.replace(/[^\w-]/g, (character) => `\\${character}`);
  const missing = classes.filter((name) => !css.includes(`.${escaped(name)}`));
  expect(missing).toEqual([]);
});
