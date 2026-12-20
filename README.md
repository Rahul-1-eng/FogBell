# FogBell

**Offline station pickups for fog-delayed winter trains.** Built for WeMakeDevs Winter Hacks 2026 by Rahul Kumar Sahoo, IIT Patna.

Three students need a step-free ride back to campus. Their train is 25 minutes late. The first shuttle will be gone by the time they get to the gate, the next one has stairs, and the backup driver hasn't confirmed. Which ride can they actually take? When should they leave the waiting hall?

FogBell lets one volunteer answer both questions from a laptop, even when connectivity at the station drops. It works with groups and seat counts. Students can scan the instructions without installing an app, sharing a phone number or opening a link.

## Run it

With Node.js 20+ and npm, run these commands in the project directory.

```sh
npm ci
npm test
npm start
```

Visit [localhost:4173](http://127.0.0.1:4173). Alternatively, run `npm run build` and open `dist/FogBell.html` directly in a modern browser. The generated file includes the policy engine, interface, font and QR encoder. You need internet for the first dependency install only. No keys, cloud account, CDN or backend.

## Reproduce the demo

The example is a fictional shift near IIT Patna. Times and vehicles are illustrative. This is not a live railway timetable or an official institute service.

1. Start with **10 of 10** students seated. Use the circular arrow and **Load demo** if the desk has a saved shift.
2. Select **Delay A by 25 min**. Group A is ready at 21:25. It moves from Pine to Indigo, while B moves up to Pine. C and D stay put.
3. Open **AWS Cedar** and expand the policies. For A, Pine leaves too early, Amber lacks step-free boarding and Reserve has no confirmed driver. Only Indigo qualifies.
4. Select **Indigo** beside A. Its card gives a 21:40 departure from the waiting hall for a 21:50 pickup. Switch to Hindi. Scan the QR in airplane mode with a reader that supports UTF-8 text.
5. Close the card. Edit Indigo and clear the driver confirmation. Save. Five students now have no seat. The green panel estimates the benefit of calling Reserve. This check changes no bookings.
6. For the simulation, select **Review Reserve**, tick driver confirmation and save. All 10 have seats again. The aggregate ready-to-departure wait is 69 rider-minutes, or 6.9 minutes per seated rider. Open **Run sheet** to print the dispatch list.

These figures come from the sample inputs. They are not measured travel-time savings.

## Where AWS fits

[AWS open-source Cedar](https://github.com/cedar-policy/cedar) runs in the browser through the official `@cedar-policy/cedar-wasm` package. The same policies run in Node for tests. No cloud deployment is required.

- Each boarding decision uses a group principal, the Board action, a shuttle resource and a ready time in context. Explicit forbids cover a late arrival, missing access, an unconfirmed driver and insufficient capacity for the whole group.
- The application passes only allowed pairs to the solver. **AWS Cedar** shows actual policy IDs translated to reasons. If policy evaluation fails, the edit is rejected.
- Cedar is a local decision engine. A volunteer must confirm driver and vehicle details. It cannot independently verify a driver's identity or prevent a device owner modifying client code.

## How the plan is computed

Each group stays together. A group is ready at its scheduled arrival plus delay plus walking allowance. The solver maximises the number of riders seated, then minimises total rider-minutes between readiness and departure, then minimises switches from one assigned shuttle to another.

For each departure, a bitmask identifies the groups already seated. The solver tries every subset of unused, eligible groups fitting the vehicle. Future options depend only on the seated mask, so it can keep the cheapest prefix per mask. The transition count is bounded by O(vehicles × 3^groups). The desk caps a shift at 10 groups and 6 departures.

When riders remain unassigned, a separate calculation confirms each pending driver individually in a copy of the shift. It ranks alternatives by extra riders seated, then wait. The volunteer must confirm the actual change. The suggestion is for one additional vehicle at a time.

## Operating limits

- Start a blank shift from the reset menu. Use aliases. Times are manually entered in IST for a noon-to-noon shift. A superscript +1 marks the next calendar day.
- One planner, one device, one active tab. Browser storage holds the current shift when available. Clearing browser data or changing file locations may lose it. There is no central roster or automatic messaging.
- Plan before departure. Remove departed trips and boarded groups before replanning. Allow enough walking and boarding time, check gate access and confirm each driver. Resend updated cards and check the plan number. Old QR codes are static and cannot revoke themselves.
- A scan shares the text printed on that group's card. No contact details are required. This tool does not book railway tickets, authorize real transport or predict fog.

## Verification

`npm test` runs seven tests including a 100-shift deterministic comparison against an independent exhaustive search, midnight rollover, ties, unsplittable groups, failure handling, backup simulation and maximum desk size. Browser checks also covered desktop and mobile layouts, persistence, offline QR decoding in English and Hindi, print output, editing and undo.

## Credits and disclosure

- OpenAI ChatGPT / Codex assisted substantially with design, implementation, testing, documentation and demo production. The example data is synthetic.
- [Cedar WASM](https://www.npmjs.com/package/@cedar-policy/cedar-wasm) 4.16.0, Apache-2.0. See Apache-2.0.txt.
- [Manrope](https://github.com/sharanda/manrope) by the Manrope Project Authors via Fontsource, SIL Open Font License 1.1.
- [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase, MIT. See QR-LICENSE.txt. The app embeds third-party license texts under How it works & credits.
- Screen captures of this app were produced with Playwright and Chromium. The demo uses synthetic narration from [Piper LJ Speech](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ljspeech/high), trained on the public-domain LJ Speech dataset, and FFmpeg for assembly. No voice model is distributed in the app.
