# Toast

A short confirmation that floats above the feedback bar, for success only.

## Use

After an action that worked and needs no follow-up: Link copied, All tests deleted. It carries a check icon and words; errors never go in a toast (use InlineMessage). It stays about four seconds and is announced politely.

## Props

`visible` · `inline` (static, for previews) · children: the message.

## Tokens

`toast-bg` (navy-950), `toast-fg`. `z-toast`.

## Motion

It fades in and rises 12px (duration-base, ease-enter), then fades out and sinks (duration-base, ease-exit), keeping its words until it has gone. Under reduced motion it appears and goes at once.
