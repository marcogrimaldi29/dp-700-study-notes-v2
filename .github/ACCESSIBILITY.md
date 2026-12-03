# Accessibility

These notes should work for everyone studying for DP-700, whether you read them with a mouse, a keyboard, a screen reader, a magnifier, high zoom or another assistive technology. This statement sets out what the site does today, how I last checked it, where it still falls short, and how to tell me when something gets in your way.

> [!NOTE]
> **Target: [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/).** This is the standard I work towards, not a claim that the site conforms to it. How I checked the site against it is set out under [Latest Check](#-latest-check).

---

## ✅ What's in Place

- **Keyboard:** every link and button works from the keyboard and shows a clear focus outline. A **Skip to content** link comes first on every page. Below 1,080 pixels wide the page tabs fold into a menu: the menu button says whether it's open, **Esc** closes it and puts focus back on the button, and while it's closed its links are skipped. The floating **Back to home**, theme and **Back to top** buttons appear whenever they take focus, so focus is never on something you can't see. Tables, code blocks and diagrams that are too wide for the screen can take keyboard focus, so you can scroll them with the arrow keys.
- **Screen readers:** each page declares its language and has landmarks for the header, the main content and the footer. The page tabs, the **On this page** contents and the floating buttons sit in separately labelled navigation regions, and icon-only buttons have text labels. Headings follow in order without skipping levels, and a wide table or code block that you can scroll is announced with the name of its section or its language.
- **Diagrams:** each diagram sits in a figure, and a screen reader announces it as an image named after its caption, or after the heading above it where there's no caption. The text around each diagram explains what it shows.
- **Images:** the only images are the site logo and my photo in the footer. Both sit next to text that says the same thing, so they're marked as decorative and screen readers skip them.
- **Colour and contrast:** all text I measured reaches the WCAG AA ratio of 4.5:1 (3:1 for large text) in both the light and dark themes, including text on the home page banner, table headers, numbered steps and diagram labels. Links in running text are underlined, and each kind of callout has its own icon as well as its colour, so colour is never the only signal. The site follows your operating system's light or dark setting until you pick a theme.
- **Motion:** if your device asks for reduced motion, transitions, animations and smooth scrolling are turned off.
- **Zoom and small screens:** the layout reflows down to 320 pixels wide (the same as 400% zoom on a 1,280-pixel screen) without the page scrolling sideways. Long words and code wrap instead of widening the page.
- **Print:** printing leaves out the header, the contents, the footer and the floating buttons, so you get just the notes.

## 🔍 Latest Check

**December 3, 2026.** I checked all eight pages of the live site with [axe-core](https://github.com/dequelabs/axe-core) 4.14.1 against the WCAG 2.0, 2.1 and 2.2 Level A and AA rules and axe's best-practice rules, in both themes, at desktop width (1,280 pixels) and at 320 pixels. I loaded each page fresh in each theme and waited for every diagram to finish drawing before scanning. I scanned each page again with the menu open at 320 pixels and with the floating buttons showing. axe flags text on gradients and in generated content as "needs review" instead of passing or failing it, so I measured that text by hand: the home page banner at widths from 320 to 1,600 pixels, table headers, the numbers in numbered steps and the labels inside diagrams. By hand, I also checked the Tab order forwards and backwards from the top of a page, the focus outline on each stop, the closed menu, the skip link, scrolling wide tables with the keyboard, reflow at 320 pixels, diagram and table markup, alt text and heading levels. All of it ran in a Chromium-based browser.

It found these WCAG failures:

- **Contrast (1.4.3):** text on the home page banner in both themes, warning callout titles, tip callout titles in the dark theme, the footer's **Maintainer** badge, table headers in the dark theme, the page label above the title on three pages, the badges on two kinds of home page card, the active page tab, a blue label on the Fabric Foundations page, the numbers in numbered steps in the dark theme, diagram arrow labels in the dark theme, and grey secondary text where it sits over the page's background glow
- **Use of colour (1.4.1):** links in running text stood out from the text around them by colour alone
- **Reflow (1.4.10):** at 320 pixels, the footer links and long inline code made pages scroll sideways, and the site name was cut off in the header
- **Keyboard (2.1.1):** tables and code blocks that scroll sideways couldn't take keyboard focus
- **Focus visible (2.4.7):** the floating buttons could take focus while invisible, and at narrow widths the closed menu's links stayed in the Tab order off-screen
- **Bypass blocks (2.4.1):** there was no skip link, and the home page had no main landmark
- **Name, role and value (4.1.2):** the menu button didn't say whether the menu was open, and diagrams had no accessible name

It also found best-practice problems that aren't WCAG failures: headings out of order, two navigation regions with no label, content outside any landmark, empty table header cells, symbols used as button labels, and logo alt text that repeated the site name.

All of them were fixed. A re-check of the updated site on the same pages, themes, widths and states turned up three more problems: a long phrase still made one page scroll sideways at 320 pixels, two scrollable tables on one page had the same name, and between 981 and 1,160 pixels the row of page tabs crowded the site name. I fixed those too, and the final pass found no violations. Every measured text now reaches at least 4.5:1: the lowest are 4.62:1 on a red table header and 4.71:1 on the home page banner.

Automated tools catch only part of what matters, so treat this as a self-assessment, not a guarantee.

## 💻 Supported Environments

The site is built for current versions of Microsoft Edge, Google Chrome, Mozilla Firefox and Apple Safari, on desktop and mobile. If something doesn't work with NVDA, JAWS, Narrator, VoiceOver, TalkBack or any other assistive technology, treat it as a bug and report it.

## ⚠️ Known Limitations

- **Not yet tested by a screen-reader user.** The checks above are automated or done by keyboard. Nobody has yet worked through the notes with NVDA, JAWS or VoiceOver.
- **Checked in one browser engine.** The latest check ran in a Chromium-based browser, so Firefox and Safari haven't been checked separately.
- **No automated check runs when the site is published,** so a later change could bring in a problem that stays until the next manual check.
- **Diagrams are drawn as images.** A screen reader gets each diagram's name and the explanation in the text around it, but it can't follow the diagram's boxes and arrows one by one.
- **Wide tables and code scroll sideways** on narrow screens rather than shrinking the text. You can scroll them with the keyboard, but it can still be awkward with a screen magnifier.
- **On this page is hidden below 980 pixels wide.** The headings are still there to jump between with a screen reader or to scroll to, but there's no contents list on narrow screens.
- **English only.** The notes follow the English version of the exam and Microsoft's English documentation.

## 🐞 Reporting a Barrier

If something gets in your way, please [open an issue](https://github.com/marcogrimaldi29/dp-700-study-notes-v2/issues/new?template=ISSUE_TEMPLATE.md), tick **Bug** (or **Device issue** if it only happens on one device), and start the title with **"Accessibility:"**.

It helps to include:

- What you were trying to do, and what got in the way
- A link to the page or section
- Your device, operating system and browser
- Any assistive technology you use, with its version if you know it
- A screenshot or recording, only if you're comfortable sharing one

You never need to share anything about your own functional diversity, only what went wrong. If you can't use GitHub, send me a private message on [LinkedIn](https://www.linkedin.com/in/marco-grimaldi29/) instead, starting it with **"Accessibility: DP-700 Study Notes v2"**.

## 🔄 What Happens Next

Barriers that stop you reading or getting around the notes come first, ahead of other site bugs and content suggestions. I maintain the site on my own, so fixes are best effort, as the [contributing guide](https://github.com/marcogrimaldi29/dp-700-study-notes-v2/blob/main/.github/CONTRIBUTING.md) explains. If a fix will take a while, I'll suggest a workaround on the issue where there is one.

---

*Last reviewed: December 3, 2026.*
