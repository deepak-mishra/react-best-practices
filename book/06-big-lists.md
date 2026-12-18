# 6. Big lists

Lists are where React performance problems become visible to users, because they multiply everything. A 0.2ms row is nothing. Ten thousand of them is two seconds, and that's before the browser lays out ten thousand DOM nodes.

There are two separate costs, and they have separate fixes:

1. **Too many rows exist.** Rendering, DOM creation, layout and memory all scale with row count. Fix: render only what's visible.
2. **Too many rows re-render.** One row changes and all of them render again. Fix: make rows skippable.

You often need both. A virtualized list of 30 rows that all re-render on hover still janks if each row is a heavy component.

---

## 6.1 Rendering rows nobody can see

**Symptom.** A page with an orders table takes seconds to mount. Scrolling is fine, but the first paint and any update to the list are slow. The Elements panel shows 10,000 `<li>`s.

```tsx
<ul>
  {rows.map((row) => <li key={row}>{row}</li>)}
</ul>
```

**Why.** React has to create 10,000 elements, the DOM has to create 10,000 nodes, and the browser has to style and lay out all of them. A 320px viewport shows 10 of them.

**Fix: windowing.** Render the visible rows plus a few on each side (overscan), inside a spacer as tall as the full list, so the scrollbar still looks right. For fixed-height rows the math fits in a hook:

```ts
const first = Math.floor(scrollTop / rowHeight)
const visible = Math.ceil(viewportHeight / rowHeight)
const startIndex = Math.max(0, first - overscan)
const endIndex = Math.min(rowCount, first + visible + overscan)
```

```tsx
<section aria-label="Orders" tabIndex={0} style={{ height: viewportHeight }} onScroll={onScroll}>
  <div style={{ height: rowCount * rowHeight }}>
    <ul style={{ transform: `translateY(${startIndex * rowHeight}px)` }}>
      {rows.slice(startIndex, endIndex).map((row) => <li key={row}>{row}</li>)}
    </ul>
  </div>
</section>
```

(Geometry computed at runtime is the one place inline styles are the right tool.)

**Proof.** Broken: 10,000 list items in the DOM. Fixed: 15 at the top (10 visible + 5 overscan below), and 20 after scrolling to row 5,000 (5 overscan each side). "order #5000" is rendered.

**In production, use a library.** TanStack Virtual or react-window handle variable and dynamic row heights, measurement, horizontal and grid layouts, and scroll restoration. The hook in this repo is there so you know what they're doing.

**When not to.** Under a few hundred simple rows, windowing adds complexity for little gain, and it breaks the browser's find-in-page (Ctrl+F only sees rendered rows), plus some accessibility and printing expectations. For long, mostly static content, try `content-visibility: auto` in CSS first. The browser skips layout and paint for offscreen sections and you keep real DOM.

Code: [`src/ch06-lists/01-windowing`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch06-lists/01-windowing)

---

## 6.2 Selecting one row renders all of them

**Symptom.** Clicking a row to select it lags, and the lag grows with the table.

```tsx
{ids.map((id) => (
  <Row
    key={id}
    id={id}
    isSelected={id === selectedId}
    onSelect={(next) => setSelectedId(next)}
  />
))}
```

**Why.** `selectedId` lives in the table, so the table renders, so every row renders (chapter 1). `Row` isn't memoized, and even if it were, `onSelect` is a new function for every row on every render (chapter 3).

**Fix.**

```tsx
const MemoRow = memo(Row)

<MemoRow key={id} id={id} isSelected={id === selectedId} onSelect={setSelectedId} />
```

- `memo` so a row *can* be skipped.
- A stable `onSelect`. The state setter already is one, so pass it straight down. No `useCallback` needed.
- A per-row boolean, `isSelected`, instead of passing `selectedId` to every row. If every row receives `selectedId`, every row's props change when the selection changes, and `memo` skips nothing.

**Proof.** Mount plus two selections on 1,000 rows. Broken: 3,000 row renders. Fixed: 1,003. That's 1,000 on mount, 1 for the first selection, and 2 for the second (the old row unselects, the new one selects).

**The React Compiler doesn't fix this one.** The test compiles the broken table with `'use memo'` on both components and it still renders rows 3,000 times. The compiler caches values within a render, but elements created per item inside `.map` are rebuilt every time, so each row is called again. Lists are where hand-written `memo` still earns its place.

**When not to.** If rows are cheap and there are fifty of them, the broken version is fine and easier to read.

Code: [`src/ch06-lists/02-row-selection`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch06-lists/02-row-selection)

---

## Before you move on

Find out which cost you have before fixing anything. Thousands of DOM nodes means windowing. Every row rendering on a small change means memo, a stable callback, and props shaped so only the changed rows see a difference. Big tables usually need both.

Next: [Actions and forms](./07-actions-and-forms.md)
