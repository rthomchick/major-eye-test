# Button

A button for the one main action, a second action beside it, or a quiet text action.

## Use

- **Primary**: the one action that moves the student forward (See my results, Start the test, Send feedback). One per view.
- **Secondary**: an equal but quieter choice beside it (Undo), and the Give feedback button in the feedback bar.
- **Text**: a low-stakes action that should not compete (Cancel test, Cancel in the sheet). For anything destructive use ConfirmButton.
- Sizes: `md` 52px tall (the default), `sm` 44px (the feedback bar), `lg` 76px and full width (Start the test).
- Give `href` to render a link that looks like a button. It keeps the button's own text color on hover and once visited, whatever link colors the page sets.

## Props

`variant` primary | secondary | text · `size` md | sm | lg · `block` · `disabled` · `href` · `sparkle` · any button or link attribute.

## Motion

Colors fade between states over duration-fast. `sparkle` marks the one action that matters now, used on See my results when the test is complete (Motion step 3): when it turns true, a gold ring swells out from the button twice and gold glints burst around it, once (duration-sparkle). Use it for nothing else. Under reduced motion nothing plays.

## Tokens

`button-primary-bg`, `-bg-hover`, `-bg-pressed`, `-fg`; `button-secondary-bg`, `-bg-hover`, `-fg`, `-border`; `button-text-fg`, `-fg-hover`; `button-disabled-bg`, `-fg`. Radius `radius-md`, heights `control-lg` and `tap-min`.

## Accessibility

3px `focus-ring` at a 3px offset. Disabled buttons set `aria-disabled` and keep their label readable.

Source: Test and Home page canvases (`.cta`, `.ghost`, `.textbtn`, `.fb-btn`).
