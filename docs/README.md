# Najimu documentation

These pages are also a website: <https://aozame-io.github.io/najimu/>. They are also in
[Japanese](./ja/README.md) and [Simplified Chinese](./zh/README.md).

Najimu is a set of components for React, Preact and hono/jsx, with `@najimu/icons` for the icons; see the
[introduction](./introduction.md).

## Get started

- [What is Najimu](./introduction.md): What it is, how it works, and when something else fits better
- [Install](./install.md): The packages, `UiProvider`, resets such as Tailwind CSS, and browsers
- [From another library](./from-another-library.md): What `Modal`, `Checkbox`, `variant` and others are called here
- [What's new](./whats-new.md): What each version adds
- [Upgrading](./upgrading.md): What an app has to change for a new version

## Frameworks

- [React](./frameworks/react.md): A new app with Vite, and a router
- [Next.js](./frameworks/nextjs.md): The App Router, server components and `'use client'`
- [Astro](./frameworks/astro.md): Static pages and islands, with React or Preact
- [Preact](./frameworks/preact.md): A new app with Vite, and what differs from React
- [Hono](./frameworks/hono.md): Pages from a server with hono/jsx, with and without JavaScript in the browser
- [Without a framework](./without-a-framework.md): `@najimu/ui/dom`, functions that return elements for plain JavaScript

## AI

- [Work with an AI assistant](./ai.md): A text for `AGENTS.md`, this guide as Markdown, and a server for MCP
- [Claude artifacts and pages without a build step](./artifacts.md): A single HTML file that loads the components from a CDN

## Guides

- [Theming](./theming.md): Dark mode, colors, fonts, motion and the CSS variables
- [Forms](./forms.md): Labels, hints, errors, validation, reading the values, and form libraries
- [Icons](./icons.md): `@najimu/icons`: all icons with their names, sizes and styles
- [Languages and countries](./languages.md): Translations, dates and numbers of a country, right to left
- [Accessibility](./accessibility.md): What the components do for the keyboard and screen readers, and what you do
- [Testing your app](./testing.md): Unit tests in jsdom and happy-dom with Vitest or Jest, and what needs a real browser
- [Phones and tablets](./phones.md): Touch sizes, sheets from the bottom, a tab bar, swipe actions, safe areas, and which device it is
- [Installable web apps](./installable.md): What a PWA says: install it, a new version, no connection

## Screens to copy

- [Sample apps](./samples.md): Seven small apps to try, each with a theme to copy
- [Screens to copy](./screens/index.md): Which whole screens there are
- [Sign in](./screens/sign-in.md): Sign in and sign up, two-step codes, a forgotten password
- [Settings](./screens/settings.md): Settings of an account and a team, rows of settings, unsaved changes
- [Account emails](./screens/emails.md): HTML mails that confirm an address or reset a password

## Components

- [Components](./components/index.md): Every component by what you want to do
- [Buttons](./components/buttons.md): Buttons, links that look like one, icon buttons, on and off, copy to the clipboard
- [Layout](./components/layout.md): The shell of an app with header and sidebar, stacks, columns, cards, split panes, headings
- [Navigation](./components/navigation.md): Links and routers, a sidebar, breadcrumbs, pages of a list, a stepper, tabs, an accordion
- [Menus, dialogs and popovers](./components/overlays.md): Dropdown menus, modals, confirming, drawers and sheets, popovers, tooltips, right click, a command palette
- [Feedback](./components/feedback.md): Alerts, toasts, spinners, skeletons, progress, badges, empty states, errors, downloads
- [Toolbars](./components/toolbars.md): A bar of small tools over an editor or a preview
- [Panels and logs](./components/panels.md): A panel beside the work, and a log of events
- [Guides on the screen](./components/guides.md): Product tours and tips on the screen, and making them without code

## Input

- [Text and numbers](./components/text-fields.md): Text, passwords, numbers, codes, search, text edited in place, choosing files to upload
- [Choosing](./components/choosing.md): Checkboxes, radio buttons, switches, selects, autocomplete, multi-select, sliders, ratings
- [Dates and times](./components/dates.md): Pickers for a day, a range, a time or a month, calendars, holidays, a schedule
- [Colors](./components/colors.md): Color pickers, swatches, an eyedropper, palettes, contrast
- [Emoji picker](./components/emoji.md): Choosing an emoji, with search and skin tones
- [Icon picker](./components/icon-picker.md): Letting users choose an icon and its color
- [On-screen keyboard](./components/keyboard.md): Keys on the screen for a kiosk or a PIN
- [Location](./components/location.md): Asking where the device is
- [Drag and drop](./components/drag-and-drop.md): Moving your own elements within and between lists, trees and windows

## Data

- [Data](./components/data.md): Tables that sort and filter, a spreadsheet, lists, trees, kanban boards, avatars, tags, key figures, timelines
- [Dashboards](./components/dashboards.md): Widgets that people arrange, time ranges, logs, traces, alerts, SLOs
- [Charts](./charts.md): Bar, line, area, pie and donut, scatter, histogram, gauge, heatmap, treemap, funnel, Sankey, sparkline
- [Maps](./maps.md): Countries and regions colored by a number
- [Street map](./street-map.md): A map to zoom down to the streets, with pins and a field for an address
- [Organizations](./components/organizations.md): Members, invitations, roles and permissions, org charts, switching workspaces
- [Cards and tickets](./components/cards.md): Credit cards, member cards and tickets that turn
- [QR codes and barcodes](./components/codes.md): Making a QR code or a barcode, also as a file
- [Link previews](./components/links.md): A card for a pasted link, and Open Graph tags for your pages

## Files and documents

- [Files](./components/files.md): A file manager with folders, thumbnails, uploads and previews
- [Comments on files](./components/comments.md): Comments on a place or on words in a PDF, a table or your own viewer
- [Markdown](./markdown.md): Showing a text written in Markdown, also one from a stranger
- [Markdown editor](./markdown-editor.md): A field for writing Markdown, with buttons and a preview
- [Rich text editor](./rich-text-editor.md): A WYSIWYG field that gives you Markdown
- [PDF viewer](./pdf.md): Showing a PDF: zoom, search, thumbnails, comments, saving
- [Excel and Word viewers](./office.md): Reading `.xlsx` and `.docx` files on the page
- [Viewers for CSV and JSON](./components/viewers.md): Showing CSV as a table and JSON as a tree
- [Code and changes](./code.md): Code with colors for its syntax, and a diff of two versions
- [3D model viewer](./model.md): Turning a GLB, STL or other 3D file on the page
- [Fonts](./components/fonts.md): Looking into a font file: its letters and a text to try

## Chat and calls

- [Chat](./components/chat.md): Messages, the field to write in, attachments and suggestions
- [Chat with an assistant](./components/assistant.md): AI chat: reasoning, tool calls, sources, feedback, other answers
- [Messaging](./components/messaging.md): Chat between people: conversations, reactions, replies, mentions, read receipts, typing
- [Voice conversation](./components/voice.md): Talking to an assistant, and the level of the microphone
- [Video calls](./components/calls.md): Tiles of people, the controls, a lobby, an incoming call, sharing the screen

## Pictures, video and sound

- [Pictures and video](./components/media.md): Images, galleries, a lightbox, carousels, a video player, picture in picture
- [Cropping and profile pictures](./components/cropping.md): Cutting a picture, and uploading a profile picture
- [Drawing on photos and pages](./components/drawing.md): A pen, arrows and shapes over a picture or a page
- [Camera](./components/camera.md): Taking a photo, and scanning a QR code or a barcode
- [Recorder](./components/recorder.md): Recording the voice, with its waveform
- [Playback](./components/playback.md): Your own controls for sound or video
- [Music](./components/music.md): A player bar, playlists, covers and lyrics

## Clocks, calculator and dice

- [Clocks and timers](./components/time.md): A clock, a countdown, a stopwatch and a timer
- [Calculator](./components/calculator.md): A pocket calculator
- [Dice](./components/dice.md): Rolling dice, also `2d6+3`

## Developer tools

- [Frames](./components/frames.md): A page inside of a page (`<iframe>`), and messages between them
- [Device frames](./components/devices.md): A phone, a tablet or a computer around a page
- [Running code](./components/code-runner.md): A playground that runs JavaScript, apart from your page
- [Tools for looking at a page](./components/page-tools.md): Measuring, outlines, and the contrast of a page
- [Save a part of the page as a picture](./components/picture-button.md): A screenshot of one element as a PNG

## More

- [FAQ](./faq.md): Short answers, such as about size, browsers and the license
