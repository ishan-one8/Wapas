<p align="center">
  <img src="wapas/docs/readme/slip.svg" width="100%" alt="Wapas: your money has a deadline. A case slip prints from a slot. A ₹25,000 UPI debit at 10:00 on 9 Dec 2026 was reported to 1930 and to the bank in time. Under the RBI 2017 circular, para 6(b), the customer's share is ₹0. The bank must reverse the debit by 23 Dec and resolve the complaint by 10 Mar 2027. The 1930 acknowledgement number is still missing.">
</p>

<p align="center">
  <a href="https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/"><b>Open the live app</b></a> &nbsp;·&nbsp; <a href="#the-three-minute-tour">Three-minute tour</a> &nbsp;·&nbsp; <a href="#receipts">Receipts for every claim</a> &nbsp;·&nbsp; <a href="#run-it-on-your-laptop">Run it on your laptop</a>
</p>

**Wapas** (वापस, Hindi for "back") is for the hours after money leaves your account through UPI or card fraud. Tell it what happened in your own words, in English or Hindi. It works out which RBI rules cover your debit, counts your reporting deadline the way RBI counts it, tells you what to say to your bank, and drafts the complaint, the follow-ups and, under the 2027 rules, RBI's compensation application.

The bank still decides your case. Wapas makes sure you ask on time, with the right paragraph and the right evidence.

> [!IMPORTANT]
> **Money just left your account?** Call **1930** or report at [cybercrime.gov.in](https://cybercrime.gov.in/), and call your bank on the number in its app or on your card. Those are the official channels. Wapas is your working file alongside them.

The slip above isn't a mock-up. [`make_art.mjs`](wapas/docs/readme/make_art.mjs) runs the rule engine on a sample case and draws whatever the engine answers. Every date, amount and paragraph number in both pictures on this page is engine output.

## The clock nobody shows you

<img src="wapas/docs/readme/clock.svg" width="100%" alt="The same ₹25,000 debit, not reported yet, shown over fifteen days from Wed 9 Dec 2026. Working days are numbered. 12 Dec (second Saturday), 13 Dec and 20 Dec (Sundays) are not counted, but 19 Dec (third Saturday) is. Report by 14 Dec and your share is ₹0 (para 6(b)). From 15 to 18 Dec your share is capped at ₹10,000 (para 7(ii), Table 1). From 19 Dec the bank's own policy decides (para 7(iii)).">

RBI's 2017 circular on customer liability splits the days after an unauthorised debit into three windows, counted in working days from the bank's alert. Sundays and the second and fourth Saturdays don't count.

- **Days 1 to 3.** If someone else broke in, your share is zero (para 6(b)).
- **Days 4 to 7.** Your share is capped by account type: ₹5,000 for a basic savings account, ₹10,000 for a savings account, and up to ₹25,000 for larger business accounts and high-limit credit cards (para 7(ii), Table 1).
- **After that.** The bank's board-approved policy decides (para 7(iii)).

Most people never see this clock. They wait for the bank to call back while the windows close.

On 1 January 2027, new RBI Directions replace it with a five-calendar-day window and add a compensation scheme for people who were tricked into sharing an OTP or forced into a payment (paras 76K to 76T). Wapas carries both rule packs and picks one by the date of the debit.

## AI reads. Rules decide.

People don't write "₹25,000 on 2026-12-07 at 22:30". They write *"kal raat 25 hazaar kat gaye"*. So Wapas lets software help with reading, and never with deciding.

| Reads: help is welcome, and you confirm every value | Decides: plain code, no model, same answer every time |
| --- | --- |
| **Your own words.** A parser reads amounts, dates and what happened, including Hindi words such as कल and आज. Where it can't, Amazon Bedrock (Nova Micro) may *propose* values for the fields it left empty. Phone numbers, UPI IDs, card and account numbers are masked before your text is sent, and the reply is checked against allowlists twice. | **Which rules apply.** The RBI 2017 circular or the 2027 Directions, chosen by the date of the debit. |
| **A screenshot of your bank alert.** Read in your browser with Tesseract.js. The image stays on your device. You see the amount, time and reference it found, and fix any of them. | **Your share and every deadline**, each with the paragraph behind it. Two engines, one in TypeScript and one in Python, must agree. |
| **Your bank's reply.** Pasted text, sorted into resolved, partly resolved, rejected, or silent past the deadline. | **Whether that reply is complete.** A rejection must give reasons (76S). If it blames you, it must show evidence (76K). It must arrive within the deadline (76Q). |

## The three-minute tour

1. Open the [live app](https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/). Select **Inspect the receipt** and tap Reference, Time and Amount to see what to save from a bank alert.
2. Open **Estimate your recovery**. Move the reporting day and watch your share change, then try your own amount and situation, or the 2027 rules.
3. In **What to say to your bank**, pick why you're calling. Add the complaint number and follow-up date, then download the script with your notes.
4. Paste a suspicious message into **Who sent that message?**. The words that give a scam away are marked on your device, and nothing is sent.
5. Select **See a sample case** for a full workspace with deadlines, evidence and letters. Then start your own with **Tell us what happened**, in English or हिन्दी.

<details>
<summary><b>Everything on the home page</b></summary>
<br>

| Section | What it does for you |
| --- | --- |
| **Call 1930 · Report fraud** | Always on the first screen. On phones, a bar with **Call 1930** and **Start recovery** follows you as you scroll. |
| **Inspect the receipt** | A sample debit slip prints in. Tap Reference, Time or Amount to see exactly what to save from your bank alert. |
| **What changes if you wait?** | Step through reporting days and watch the amount you can claim change, then open the calculator for your own amount, date and situation. |
| **What to say to your bank** | A call script for three situations, with notes for the complaint number and follow-up date, to copy or download in English or Hindi. |
| **What your bank does, and what Wapas adds** | Side by side: what the bank handles, and the gaps Wapas fills. |
| **Stop the next debit** | Five things to do in the first minutes. Tick **Block your card and UPI** and the card on screen turns to *blocked*. |
| **"Not genuine." Is that enough?** | How Wapas checks a bank's reply against what RBI says it must contain. |
| **Who sent that message?** | Paste a follow-up SMS or call script. Wapas marks the words that give a scam away, on your phone, without sending anything. |
| **How to build your case** | The eight documents a recovery needs, grouped by step. Open one to see what Wapas writes for you. |
| **Questions people ask first** | Straight answers: what to do first, whether the money comes back, OTPs, privacy, and what to do after a rejection. |

Every screen works in English and Hindi, has a larger-text switch, works with a keyboard alone, and stays still when your device asks for reduced motion.

</details>

## Receipts

Every number on this page comes with the command that produces it. Run them inside `wapas/`.

| Claim | Command | Result |
| --- | --- | --- |
| The rule engine passes its tests | `npm test` | 195 of 195 pass (14 Dec 2026) |
| The Python and TypeScript engines agree on every shared fixture, and produce the same hash over 10,000 generated cases | `npm test` (Python half) | 12 of 12 checks OK |
| The case API checks tokens, keeps each case to its owner and never echoes a token back | `npm run test:api` | 61 of 61 OK |
| The bank-reply check finds missing reasons, missing evidence and late replies | `npm run test:bank-reply` | 17 + 6 OK |
| The types check | `npm run typecheck` | clean |
| The live AWS stack works end to end: cases, owners, helpers, uploads and deletion | `python3 scripts/verify_live.py` | 56 of 56 checks (8 Dec 2026, ap-south-1) |
| Sixteen writes to one case at the same moment lose nothing | same run | 16 of 16 kept |
| The live API answers quickly | same run, 20 calls to `/health` | median 93 ms, p95 182 ms |
| The pictures on this page are engine output | `node docs/readme/make_art.mjs` | prints each value it drew |

<details>
<summary><b>Every paragraph Wapas can cite</b></summary>
<br>

From the versioned rule pack [`rules/packs.json`](wapas/web/rules/packs.json) (version 2026-11-28.1) and the bank-reply check.

| Rule set | In force | Paragraphs |
| --- | --- | --- |
| RBI circular DBR.No.Leg.BC.78/09.07.005/2017-18, 6 Jul 2017 | until 31 Dec 2026 | 6(a) the bank's fault · 6(b) a third-party breach · 7(i) your negligence · 7(ii) and Table 1 the capped share · 7(iii) bank policy · 9 reversal within 10 working days · 10 resolution within 90 days · 12 burden of proof |
| RBI (Commercial Banks – Responsible Business Conduct) Third Amendment Directions, 2026 | from 1 Jan 2027 | 4(15A) fraudulent payments · 76K evidence · 76L · 76M · 76N · 76O · 76P · 76Q response deadlines · 76S reasons · 76T(1) compensation of 85% of the net loss, up to ₹25,000 · 76T(2) who pays · 76T(4)–(5) and Annex II(1) the application form |

</details>

## Built on AWS, in Mumbai

Everything runs in `ap-south-1`, defined in one SAM template: [`infra/template.yaml`](wapas/infra/template.yaml).

| Service | What it does here | Status |
| --- | --- | --- |
| API Gateway and Lambda (Python 3.12) | Serve the app and the case API from one function | Live |
| DynamoDB | Stores cases, with conditional writes so two tabs can't overwrite each other | Live |
| S3 | Holds uploaded evidence and deletes it after one day | Live |
| CloudWatch | Dashboard for requests, errors and latency | In the template |
| Amazon Bedrock, Nova Micro | Proposes missing facts from your words, as described above | Off until `UnderstandEnabled=1` |
| Amazon Polly, Kajal (neural) | Reads your next step aloud in Hindi or Indian English, within a daily cap | Off until `SpeakEnabled=1` |
| CloudFront | CDN in front of the API | In the template; waiting on AWS account verification |

With Bedrock and Polly switched off, every feature still works: the parser reads, and the browser's own voice speaks.

## Run it on your laptop

You need Python 3.11 or later. From the repository root:

```sh
cd wapas
python3 scripts/stage_public.py
python3 scripts/dev_server.py 8786
```

Then open <http://127.0.0.1:8786/>. The preview listens only on your machine and keeps cases in memory. Re-run the staging command after changing frontend files, and restart the server after changing Python code.

For engine work, use Node.js 24 inside `wapas/`:

```sh
npm ci
npm run typecheck
npm test
npm run build:engine
npm run stage:public
```

For the browser journeys, install Playwright in a virtual environment:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install playwright requests pyyaml boto3
python -m playwright install chromium
npm run test:browser
npm run test:guide
npm run test:bank-call
npm run test:workspace-journey
npm run test:visual
```

## Where things live

| Path | What's there |
| --- | --- |
| [`wapas/web/`](wapas/web/) | The app: home page, bilingual guide, case workspace and evidence tools |
| [`wapas/engine/`](wapas/engine/) | The TypeScript rule engine, dated rule packs, fixtures and tests. The build produces the browser copy |
| [`wapas/backend/`](wapas/backend/) | The Python engine, case API, reminders, AI reader and voice |
| [`wapas/tests/`](wapas/tests/) | End-to-end journeys, keyboard checks and layout checks |
| [`wapas/infra/`](wapas/infra/) | The SAM template for AWS |
| [`wapas/docs/readme/`](wapas/docs/readme/) | The script that draws this page's pictures from the engine |
| [Engine contract](wapas/docs/ENGINE_CONTRACT.md) · [Guided recovery](wapas/docs/GUIDED_RECOVERY.md) | How confirmed facts, dates and evidence become a recovery plan |

## What Wapas won't do

- **Decide your case or promise a refund.** The bank investigates and decides. Wapas shows you the rule and the deadline so you can hold the bank to them.
- **Report for you.** It can't file your 1930 report or freeze an account. It helps you prepare both.
- **Guess bank holidays.** The engine counts RBI working days. Where a regional holiday could move a deadline, the date is marked as approximate.
- **Keep what it doesn't need.** The bank-call sheet lives in the current tab and clears on reload. Screenshots are read in the browser, and uploaded evidence is deleted from S3 after a day. Saving or sharing a case uses the API; the in-app **Privacy** screen explains each choice.
- **Pretend an estimate is a result.** The calculator applies the rule pack for the date and the facts you give it. Change the facts and the answer changes.

<br>

<p align="center"><sub>Built by <b>CaffeineComplete</b> for Campus to Cloud, AWS × Techfest IIT Bombay, 2026.</sub></p>
