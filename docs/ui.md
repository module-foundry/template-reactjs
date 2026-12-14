# UI states and SCSS

The shell retains navigation and language controls while platform bootstrap is pending or recoverable. Home shows the detected platform and status of the backend session. Router's page error and 404 pages provide recovery, and the fatal boundary can render with failed providers.

In development, Home shows a centered file tree with `src` expanded. Native disclosure controls open and close folders. Vite supplies path names for the source files, locale catalogs, Vite settings and selected root files. Production keeps the starter introduction.

| State                            | UI and recovery                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| Platform bootstrapping           | Accessible progress, bounded adapter startup                                          |
| Invalid or ambiguous launch      | Reopen in the original platform                                                       |
| Host handshake failed            | Retry the SDK handshake                                                               |
| Session loading or offline       | Show checking or waiting for connection                                               |
| Valid session / guest            | Show the verified user and expiry, or the guest message                               |
| Background failure               | Keep last valid data for transient errors and mark it stale                           |
| Confirmed session loss           | Remove previous private cache. Clear identity on verified expiry or forbidden access. |
| Initial API or contract failure  | Localized status with safe retry where applicable                                     |
| Logout pending                   | Disable the button and retain the current view                                        |
| Logout failed or outcome unknown | Offer a session read before another mutation                                          |
| Route failure                    | Invalidate the loader and reset the boundary, or reload for a failed lazy asset       |

Use a configured backend to exercise the session flows in a browser. Use `aria-busy`, status output and interruptive alerts sparingly. Keep a visible keyboard focus outline. Avoid using a color change as the sole error or selected affordance.

## SCSS Modules

Components use kebab-case names for both files, such as `navigation.tsx` and `navigation.module.scss`. Use camelCase for local selectors. Keep a `.root` or a role-specific part such as `.sessionTitle`. Mix local state with `clsx` and use a direct property for a single class. Check class references against the co-located stylesheet in review.

```scss
@use "@/shared/styles" as scss;

.root {
  &.selected {
    border-color: var(--color-focus);
  }
}

.title {
  @include scss.text-ellipsis;
}
```

```tsx
<section className={clsx(styles.root, selected && styles.selected, className)}>
  <h2 className={styles.title}>{title}</h2>
</section>
```

Avoid `.user-card__title`, `.root--selected`, `.ActionGroup`, and `styles["is" + status]`. `src/shared/styles/_index.scss` exports the side-effect-free `text-ellipsis` mixin from `abstracts/`. Sass compile-time helpers belong in that public entry point only if reused.

## Theme

`src/app/index.ts` loads `shared/styles/global.scss` once. That stylesheet loads the palettes from `variables/` and the reset and element defaults from `abstracts/`. `<html theme="dark">` selects dark semantic variables. `theme="light"`, missing, and unsupported attributes use light. The application never reads or sets this attribute. Platform theme metadata is available independently in the runtime.
