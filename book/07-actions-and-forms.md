# 7. Actions and forms

React 19 added a model for async work that starts from a user interaction: **Actions**. An Action is a function run inside a transition, sync or async. Form `action` props, `useActionState`, `useOptimistic` and `useFormStatus` are all built on it.

The pitch is less code: no `isLoading` / `error` / `data` triplet per form. I care more about correctness. Hand-rolled async state gets ordering, pending state and rollback wrong in ways that only show up under a slow network, which is exactly where your users are and your laptop isn't.

---

## 7.1 Out-of-order responses

**Symptom.** A user clicks quantity 1, then quickly 2. The UI settles on 1. The server has 2.

```tsx
const [saved, setSaved] = useState(0)
const [isSaving, setIsSaving] = useState(false)

async function submit(quantity: number) {
  setIsSaving(true)
  setSaved(await save(quantity))
  setIsSaving(false)
}
```

**Why.** Two requests in flight, last response wins (the same race as section 2.2, now in an event handler). `isSaving` is wrong too: it flips to `false` when the *first* request finishes, while the second is still running.

**Fix.**

```tsx
const [saved, dispatch, isPending] = useActionState(
  async (_previous: number, quantity: number) => save(quantity),
  0,
)

<form>
  <button formAction={() => dispatch(1)}>one</button>
  <button formAction={() => dispatch(2)}>two</button>
</form>
```

`useActionState` queues dispatches and runs them **in order**, passing each one the result of the previous. `isPending` stays true until the queue is empty. Passing the dispatcher to a form `action` or `formAction` wraps it in a transition for you. Outside a form, call it inside `startTransition`.

**Proof.** Request 1 takes 50ms, request 2 takes 10ms. Broken settles on "saved 1". Fixed settles on "saved 2", and neither shows "saving" at the end.

**When not to.** Sequential means the second save waits for the first. For independent requests, like liking two different posts, that's a needless delay. Use separate state per item, or a mutation library with per-key tracking.

Code: [`src/ch07-actions/01-action-state`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch07-actions/01-action-state)

---

## 7.2 Optimistic updates that never roll back

**Symptom.** The like counter goes up instantly. The request fails because of rate limiting. The counter stays up. Reload, and it's back down.

```tsx
onClick={() => {
  setLikes((n) => n + 1)
  sendLike().catch(() => {})
}}
```

**Why.** Optimistic by hand means writing the rollback by hand, in every catch, correctly, including when two optimistic updates overlap. It gets skipped.

**Fix.** `useOptimistic` makes the optimistic value temporary by design. It exists only while the action is pending. When the action ends, React shows the real state again:

```tsx
const [likes, setLikes] = useState(initialLikes)
const [error, setError] = useState<string | null>(null)
const [optimisticLikes, addOptimisticLikes] = useOptimistic(
  likes,
  (current, delta: number) => current + delta,
)

onClick={() =>
  startTransition(async () => {
    setError(null)
    addOptimisticLikes(1)
    try {
      await sendLike()
      startTransition(() => setLikes((n) => n + 1))
    } catch {
      // nothing to undo: the optimistic value disappears on its own
      startTransition(() => setError('Could not save your like. Try again.'))
    }
  })
}
```

On success you commit the real state, which now matches the optimistic one. On failure there's nothing to undo: the optimistic value disappears, and all that's left is telling the user.

Note the inner `startTransition` after `await`. State updates after an `await` inside a transition are not automatically part of it. That's a current React limitation, and the docs tell you to wrap them again.

**Proof.** Both versions show "11 likes" while the request is in flight. When it fails, broken stays at 11 and fixed goes back to 10 and shows an alert. A successful like stays at 11.

**When not to.** Don't be optimistic about things users can't easily verify or undo, like payments, deletes or sends. A spinner is the honest UI there.

Code: [`src/ch07-actions/02-optimistic`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch07-actions/02-optimistic)

---

## 7.3 Controlled everything

**Symptom.** A 30-field settings form. Typing in any field lags on mid-range phones.

```tsx
const [values, setValues] = useState<Record<string, string>>({})

{fieldNames.map((name) => (
  <Field
    key={name}
    value={values[name]}
    onChange={(v) => setValues((all) => ({ ...all, [name]: v }))}
  />
))}
```

**Why.** One state object for the whole form, so every keystroke renders the form and all 30 fields. With a design-system input that wraps a label, an icon, a tooltip and validation, that's a lot of work for one character.

**Fix.** The DOM already stores what's in each input. Read it once, on submit:

```tsx
<form
  action={(formData) =>
    onSubmit(Object.fromEntries([...formData].map(([key, value]) => [key, String(value)])))
  }
>
  {fieldNames.map((name) => <Field key={name} name={name} />)}
  <button type="submit">save</button>
</form>
```

**Proof.** Typing "hello" into one field. Broken: 180 field renders (30 on mount + 30 per keystroke). Fixed: 30, all of them on mount. Both submit `field3: 'hello'`.

**Gotcha: React resets the form after a successful action.** When a function is passed to `<form action>`, React clears uncontrolled fields once the action finishes. That's usually what you want after "send", and surprising after "save settings". To keep the values, return them from a `useActionState` action and use them as `defaultValue`, or control those specific fields.

**When not to.** Keep a field controlled when the UI reacts to it while typing: live validation, a character counter, a field that shows or hides other fields. Give that field its own local state instead of putting it in form-wide state. For complex forms, react-hook-form is built on exactly this uncontrolled-by-default idea.

Code: [`src/ch07-actions/03-uncontrolled-forms`](https://github.com/deepak-mishra/react-best-practices/tree/master/src/ch07-actions/03-uncontrolled-forms)

---

## Aside: refs are props now

In React 19 a function component receives `ref` as a regular prop. `forwardRef` still works but isn't needed, and will be deprecated:

```tsx
function TextInput({ ref, ...props }: ComponentProps<'input'>) {
  return <input ref={ref} {...props} />
}
```

Ref callbacks can also return a cleanup function now, like effects. Use that instead of the old "called with `null` on unmount" convention.

---

## Before you move on

Async UI state is where ordering bugs hide, and they only show on slow networks. `useActionState` runs submissions in order, `useOptimistic` rolls back for you, and most form fields don't need to be controlled at all.

Next: [Measuring before you fix](./08-measuring.md)
