# NoticeReady

**A lease deadline should be verified before it becomes a calendar event.**

[Live app](https://notice-ready.vercel.app) · [3-minute demo](https://youtu.be/7alSnxZ7PFE) · [X post](https://x.com/orjinamehola/status/2133266884774572064) · Built with [SubQ Savant](https://docs.subq.ai) for The Contextmaxxing Competition

A renewal option can be worth millions - and it evaporates if the notice reaches the wrong
address, by the wrong method, after the real deadline. The deadline is usually not written
as a date. It is a lead time ("nine months prior to expiration") anchored to a term end that
amendments move, in a notice section that amendments rewrite.

NoticeReady reads the lease and every amendment with SubQ Savant, then refuses to publish
a date, address or notice method unless a deterministic gate can prove it: the quote is
verbatim, the whole document chain is accounted for, the governing document is the newest
applicable one, and the arithmetic is recomputed in code.

> **The point:** the model finds the evidence. Code decides what can be trusted. When it
> can't be trusted, the product says so instead of guessing.

![NoticeReady home: the hero and the proof mockups](docs/screens/home.png)

## Start here: the 60-second tour

Open [notice-ready.vercel.app](https://notice-ready.vercel.app) and walk the cases in order.
Each one is designed to show a different verdict.

| Open | What you should see | Exit |
| --- | --- | --- |
| [`case-001`](https://notice-ready.vercel.app/cases/case-001) | Five verified items. The renewal deadline is **2028-06-30**, and the app shows the superseded base-lease read: **2028-12-30**. Both notice addresses and the delivery method are verified too. | `0` |
| [`case-002`](https://notice-ready.vercel.app/cases/case-002) | A refusal. The body says nine months, Exhibit F says 180 days, and nothing resolves which wins. No date is published. | `2` |
| [`case-003`](https://notice-ready.vercel.app/cases/case-003) | A refusal. The proposed lead time quotes a sentence that is not in the lease. It is rejected, not averaged. | `2` |
| [`case-004`](https://notice-ready.vercel.app/cases/case-004) | A block. One amendment is an image-only scan, so the entire calendar is withheld. | `3` |
| [`portfolio-001`](https://notice-ready.vercel.app/cases/portfolio-001) | 250 leases, 639 documents, ~571k tokens in one pass: planted needles, seven conflicts and six premises leased twice with different deadlines. | `2` |

Then open the [playground](https://notice-ready.vercel.app/play) and run any case yourself,
or drop in your own lease documents.

Short on time? The single most important screen is `case-001`: it is the only one that
shows a deadline being *moved earlier* by an amendment - and proven.

![Toggling the proof mockup between the base lease read and the amended read](docs/screens/proof-toggle.gif)

*The same deadline, read two ways: the base lease says `2028-12-30`, the amendment chain proves `2028-06-30`.*

## How to read a case page

- **The banner is the verdict.** Green: everything checked out. Amber: some items need a
  human. Red: nothing was published.
- **The chips** count documents read, values proved, items sent to a human, and documents
  that could not be read. The `exit code` is `0` (all clear), `2` (needs a human) or `3`
  (stopped).
- **The table is the answer.** Each row has the item, the verified value, and the document
  it came from with that document's execution date. A second line shows what an older
  document would have said.
- **The ledger at the bottom** lists every document: used, set aside with a reason, or
  blocking the result.

## The problem

- "The abstract captured the option period but not the notice deadline." - CAMAudit
- "270 days does not equal nine months" - Anita Turner, tenant broker
- "nobody wrote down anywhere a human would see it again" - REA
- A Midtown nonprofit "missed its 9-month renewal deadline by three weeks", lost the option
  and relocated at a reported "$300,000 in moving and build-out costs" - New York Offices
- Courts can rescue a tenant, but "Most tenants who miss renewal deadlines will not receive
  relief" - Kinara Law, on *8750297 Canada Inc. v. Ambassador Realty Inc.*, 2025 ONSC 5479

The failure is rarely a bad lease. It is a deadline that lives on a different page from the
option, in a different document from the amendment, written as a lead time instead of a
date. A fluent summary of a lease is exactly the kind of output that can be right about the
option and wrong about the only date that matters.

## The rule the agent follows

The agent may add a date (or an address, or a notice method) to the calendar only when all
of these pass in code:

1. **Quote check** - every input quote appears verbatim in the document it cites, after
   normalizing whitespace and typographic punctuation. When a finding cites a page and the
   source has pages (PDF), the quote must appear on that page.
2. **Section check** - the section label the quote is attributed to exists in that document.
3. **Coverage check** - every document in the manifest is accounted for with a verified
   quote. "Irrelevant" is a claim that must be proved (for example, a parking-only
   amendment), never a silent skip. An unreadable document blocks the whole calendar.
4. **Precedence check** - the item's governing document must be the latest executed document
   among the sources listed. If two sources in the latest group disagree, the item is
   refused: no guessing.
5. **Arithmetic check** - for dates, the deadline is recomputed in code from the quoted
   anchor date minus the quoted lead time and must equal the proposed date.

Fail 1, 2, 4 or 5 and you get no value for that item, a `CONFLICT` or `REJECTED` record, and
exit `2`. Fail 3 and you get no calendar at all, exit `3`.

## How Savant is used

- Model `subq-savant-latest` through the SubQ API at `https://api.subq.ai/v1`, with the
  OpenAI SDK (`web/lib/savant.ts` in the app, `notice_ready/savant.py` in the reference CLI).
- One request per case: all documents in context (text inline, PDFs as `file` parts), the
  manifest, and the extraction schema.
- **Savant does** the long-context reading: every page, finding the clauses, quoting them,
  listing every source it found, and proposing a value.
- **Savant does not** decide the outcome. Precedence, coverage and date arithmetic are
  computed deterministically by the gate. A model that invents a quote or forgets an
  amendment cannot get past it.

## Run it locally

No API key needed for the offline demos: they replay the recorded Savant proposals.
Built and tested on Node 24 and Python 3.14.

**CLI (Python reference implementation)**

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
python -m notice_ready run examples/case-001 --offline   # exit 0
python -m notice_ready run examples/case-002 --offline   # exit 2
python -m notice_ready run examples/case-003 --offline   # exit 2
python -m notice_ready run examples/case-004 --offline   # exit 3
python -m unittest discover -s tests
```

**Web app (Next.js)**

```bash
cd web
npm install
npm run dev     # http://localhost:3000 (fixtures sync and the portfolio generate automatically)
npm test        # 14 tests: unit, golden cases, portfolio
npm run build
```

For live Savant runs, put `SUBQ_API_KEY` in `.env` (CLI) or `web/.env.local` (app), or set
it in the server environment.

![The playground: run a shipped case or your own lease](docs/screens/playground.png)

A live run can legitimately end in refusals - the gate is stricter than the model, and a
refusal is a result, not a crash. `out/findings.json` keeps exactly what Savant proposed
next to what the gate accepted. A live Savant run of `case-001` verified all five items
(deadline `2028-06-30`, both notice addresses, method and premises), with the same
substantive values as the offline fixture.

## The demo corpus

| Case | Shows | Exit |
| --- | --- | --- |
| `case-001` | The full chain: term, option, two notice addresses, method, one irrelevant amendment | `0` |
| `case-002` | Body says nine months, Exhibit F says 180 days, no precedence clause | `2` |
| `case-003` | Savant proposes a lead time whose quote does not exist in the lease | `2` |
| `case-004` | An amendment is an image-only scan; nothing may be published until it is read | `3` |
| `portfolio-001` | 250 leases, 639 documents, ~571k tokens; needles, conflicts and cross-lease duplicates | `2` |

These are demonstration fixtures, not customer leases.

### case-001 - the contracts, with addresses

| Document | Executed | What it establishes |
| --- | --- | --- |
| `lease.md` | 2020-07-01 | Premises **1200 Sixth Avenue, Suite 400, New York, NY 10036**. Term ends **2029-06-30**. Renewal notice **6 months** before term end. Landlord notice to **Harbor Property Management LLC, 450 Park Avenue, 9th Floor, New York, NY 10022**. Tenant notice to the Premises. Method: certified mail, return receipt, or overnight courier; email forbidden. |
| `amendment-1.md` | 2026-03-01 | Renewal notice **6 -> 12 months**. Landlord notice address -> **Harbor Property Management LLC, 1 Harbor Plaza, 12th Floor, Stamford, CT 06901**. Tenant notice address -> **88 Greenwich Street, 20th Floor, New York, NY 10006, Attention: Legal Department**. Email still forbidden. |
| `amendment-2.md` | 2026-08-01 | Parking spaces only. The gate must prove this before it may be ignored. |

Verified result:

```
Deadline 2028-06-30  =  2029-06-30 minus 12 months
Superseded read 2028-12-30  (from the base lease's 6 months)
Landlord notice: Harbor Property Management LLC, 1 Harbor Plaza, 12th Floor, Stamford, CT 06901
Tenant notice:   88 Greenwich Street, 20th Floor, New York, NY 10006, Attention: Legal Department
Method:          certified mail, return receipt requested, or overnight courier; email not permitted
```

A tenant who trusted the base lease would think the deadline was six months later than it is.

![case-001: five verified items, the 2028-06-30 deadline, both notice addresses](docs/screens/case-001.png)

### case-002 - the conflict

One sublease, term ending 2030-03-31. Section 3.2 says "not less than nine (9) months";
Exhibit F says "at least one hundred eighty (180) days". Both quotes verify, both are
operative, and there is no precedence clause. The gate refuses:

```
refused  renewal_notice  conflict: two operative lead-time sources dated 2021-04-01
         disagree; no precedence clause resolves them
```

The two reads are 94 days apart: following Exhibit F would leave you 94 days late.

![case-002: the conflict between the body and Exhibit F, no date published](docs/screens/case-002.png)

### case-003 - the phantom quote

Savant proposes a 90-day lead time quoted as "Landlord shall provide Tenant ninety (90)
days prior written notice". That sentence is nowhere in the lease. The gate rejects it:

```
refused  renewal_notice  rejected: lead: quote not found in lease.md
```

![case-003: the phantom quote rejected](docs/screens/case-003.png)

### case-004 - the unread amendment

The lease is readable; `amendment-3.md` is an image-only scan. Savant marks it `unread`
instead of guessing, and the gate refuses to publish anything:

```
coverage  amendment-3.md: unread - image-only scan; no text layer could be extracted,
          so its effect on the notice period is unknown
no calendar published
```

A calendar missing one amendment is worse than no calendar, because it looks complete.

![case-004: the unreadable amendment blocks the calendar](docs/screens/case-004.png)

## Try to break it

The gate is the product, so the interesting demo is feeding it bad input:

- Give two documents the same execution date but different notice periods: it refuses.
- Hand it a plausible quote that isn't in the source: it rejects the item.
- Leave one document unreadable: it publishes nothing.
- Try to sneak an amendment past it: an unaccounted document is a coverage failure.

## The portfolio: why long context

`portfolio-001` is 250 leases and 639 documents (~571k tokens) in a single pass. It plants
six notice-changing amendments at the end of the corpus - the needle a similarity-based
retrieval step is most likely to miss - seven body-vs-Exhibit-F conflicts, and six premises
leased twice with different deadlines. The cross-lease duplicate check only exists because
every lease is in the same context.

Its offline findings are a replay fixture generated from the corpus ground truth, **not** a
recorded model run. Live mode runs Savant over the same corpus. Regenerate it with
`npm run corpus` (`PORTFOLIO_LEASES=500` for a bigger one).

![portfolio-001: the same premises leased twice with different deadlines](docs/screens/portfolio.png)

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Every item verified, every document accounted for |
| `2` | At least one item refused (conflict or rejected); the rest may still be published |
| `3` | Coverage failure; nothing is published |

## How the gate works

```
case.json + documents
        |
        v
  Savant extraction  (or findings.offline.json)
        |  proposed quotes, dates, addresses, governing source
        v
  the gate
    normalize(text)
    quote in document?        section in document?
    governing source == latest executed source?
    latest group agrees?      date == anchor - lead (recomputed)?
    every document accounted for with verified evidence?
        |
        v
  calendar.md  proofs.json  conflicts.md    exit 0 | 2 | 3
```

## API

- `POST /api/run` with `{"caseId": "case-001"}` replays the offline findings through the gate.
  Add `"mode": "live"` to have Savant extract the case first (minutes, needs `SUBQ_API_KEY`).
- `POST /api/run` with `{"documents": [{"path": "lease.md", "executed": "2020-07-01", "text": "..."}], "mode": "live"}`
  runs your own documents - this is what the playground does.
- `GET /api/calendar/<caseId>` downloads the verified dates as an `.ics` calendar with a
  90-day reminder alarm (a reminder, not the deadline).
- `GET /api/notice/<caseId>` drafts a notice letter from fully verified fields only. It
  returns `409` when any item is refused or any document is unread - no proof, no letter.

The live route is capped at 300 seconds (`maxDuration`).

## Repo layout

```
notice-ready/
  notice_ready/        Python reference gate and CLI
    gate.py              deterministic checks (quotes, precedence, arithmetic, coverage)
    savant.py            SubQ API extraction
    render.py            calendar, proofs and conflicts output
    cli.py               `python -m notice_ready run <case> [--offline]`
  examples/            the four canonical cases
  tests/               reference tests
  web/                 Next.js app (the interactive demo)
    app/                 pages, /api/run, /api/calendar
    lib/                 TypeScript gate, portfolio cross-check, Savant client, ICS
    scripts/             portfolio generator, case sync
    tests/               unit, golden-case and portfolio tests
  demo/                video script, captions, and the render pipeline
  docs/screens/        the screenshots used in this README
```

Why two implementations? The Python gate came first and is the reference; the TypeScript
gate is the shipped app and is golden-tested against the same recorded outputs. Keeping
both makes drift visible.

## FAQ

**Why refuse instead of showing a low-confidence date?**
A wrong date looks finished, so nobody checks it. A refusal names the conflict and hands it
to a human.

**What is the difference between case-002 and case-003?**
case-002 is a disagreement between two real clauses. case-003 is a claim with no evidence:
the quoted sentence is not in the lease at all.

**Does it OCR scanned documents?**
No. An unreadable document blocks the calendar until a person reads it.

**Is this legal advice?**
No. It is a document-verification tool.

**What did Savant do, exactly?**
It read every document and proposed the quotes, values and governing sources. It did not
decide the outcome: precedence, coverage and arithmetic are computed in code.

**Can I try my own lease?**
Yes - the playground accepts `.md` and `.txt` documents when the server has a
`SUBQ_API_KEY`. PDFs are supported by the API, not yet by the upload form.

## Limits - what this does not claim

- The gate cannot prove Savant found **every** clause. It proves every claim is quoted,
  every document was accounted for, and the math and precedence are right. Clause recall is
  the model's job; the gate is the audit trail.
- Precedence is ordered by execution date. A document can be signed earlier but effective
  later (a side letter, an estoppel). When the latest group disagrees, the gate refuses and
  a human resolves it.
- Page-level quote verification applies to PDFs when a finding cites a page. Text files have
  no pages, so they are checked at document level.
- Scanned documents must be OCR'd upstream; unreadable input is a blocker, not a guess.
- Not legal advice.

## Roadmap

- Recorded live portfolio runs replayed in the app (today's portfolio findings are generated
  from ground truth; a single live request cannot realistically return all of that JSON).

## License

MIT
