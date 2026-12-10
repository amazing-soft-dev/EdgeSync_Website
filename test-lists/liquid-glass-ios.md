# Liquid glass iOS

Status: approved with the liquid glass site plan, 2026-12-09.

## Rules

- Hero films fill the viewport width. The copy panel stays in the content measure.
- The Solutions menu stays open while the pointer moves from the button onto a link.
- The footer mark sits immediately left of the EdgeSync word. Light glass uses a dark mark. The header over a film follows the scheme: a dark mark on light glass, a light mark on dark glass.
- Favicons follow the color scheme: dark mark for light, bright mark for dark.
- Docs, privacy, terms, and accessibility state the public facts. The accessibility page stays.
- 404, thanks, and form-error share a 70svh frame.

## Cases

| ID | Behavior | Level |
| --- | --- | --- |
| IOS1 | Moving the pointer from Solutions onto Defense keeps the menu open and the link clickable | e2e |
| IOS2 | Home, How it works, Defense, Industrial, and Maritime films are at least the viewport width | e2e |
| IOS3 | The footer mark precedes the wordmark. Over a film the header mark is dark in the light scheme and light in the dark scheme. On a light page it is dark | e2e |
| IOS4 | Docs, privacy, terms, and accessibility include the public sentences below | e2e |
| IOS5 | 404, thanks, and form-error frames are at least 70svh | e2e |
