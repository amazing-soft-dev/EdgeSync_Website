# Liquid glass restyle

Status: approved
Approved by: user, 2026-12-08
Source: the approved liquid-glass restyle plan.

## Rules

- The page sits on a light gray field, `radial-gradient(80% 60% at 50% 0%, #fafafc, #e4e6eb)`.
- Cards use the measured gray gradient, 37px radius, and an inset rim.
- Buttons are black pills, radius 999px, at least 44px tall. Hover lightens the pill.
- UI type is self-hosted Inter. Code stays Fragment Mono. No third-party font host.
- Color tokens are neutral. Focus and links stay readable in light and dark.
- Dark scheme uses a dark glass field. `.band-light` background color is `rgb(44, 44, 49)`.
- The closing promise links to Contact us at `/contact`. Header and hiring sections stay See open roles at `/roles`.
- The footer is one card with the tagline, four link groups, and the copyright. Contact stays a text link in the company group. The closing band is the only Contact us pill. No giant wordmark.
- Team cards are two columns below 1200px and four from 1200px. Below 810px each person is a horizontal card with a 96px portrait. A stand-in sentence is visible.
- Blog cards show an image, a short title, and the description. Posts open on this site. Gambit opens the public DIU page in a new tab and is not a blog post.
- Home, defense, industrial, and maritime heroes keep a same-origin film and a poster. Reduced motion keeps the poster.
- Legal pages state their subject and do not say they are drafts. They do not name confidential build components or unearned certifications.

## Cases

| ID | Behavior | Level |
| --- | --- | --- |
| LG1 | Theme tokens are neutral and load Inter plus Fragment Mono from fontsource | unit |
| LG2 | Buttons are 999px pills and the closing button is Contact us | e2e |
| LG3 | Dark scheme turns a light band to rgb(44, 44, 49) | e2e |
| LG4 | Footer keeps its groups and tagline and drops the wordmark | e2e |
| LG5 | Blog index shows four short titles and the Gambit href | e2e |
| LG6 | Legal pages contain privacy, terms, and accessibility subjects | e2e |
| LG7 | Solution heroes still serve a same-origin film, and the poster stays when motion is reduced | e2e |
