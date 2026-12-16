# NoticeReady

**Verified critical dates and notice mechanics for commercial leases, built on SubQ Savant.**

A renewal option is worth nothing if you miss the notice window. NoticeReady reads a lease
and every amendment with Savant, then refuses to put a date on the calendar unless a
deterministic gate can prove it: the quote is verbatim, the amendment chain is accounted
for, the address is current, and the arithmetic checks out.

> The abstract says the option opens in 2027. The lease says notice is due 180 days before
> the term ends. An amendment moved the term end two years later and changed the notice
> address. Savant reads all of it; the gate shows its work - or refuses.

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
date.

## What it does

Input: a case folder with the lease documents and a `case.json` manifest (document list and
execution dates).

Output, in `examples/<case>/out/`:

| File | Contents |
| --- | --- |
| `calendar.md` | Every verified item with its quotes, governing document and arithmetic |
| `proofs.json` | The same as machine-readable proof, plus the document ledger |
| `conflicts.md` | Every refused item and why (conflict, phantom quote, coverage) |
| `findings.json` | Exactly what Savant proposed, kept next to what the gate accepted |

## The rule the agent follows

The agent may add a date (or an address, or a notice method) to the calendar only when all
of these pass in code:

1. **Quote check** - every input quote appears verbatim in the document it cites, after
   normalizing whitespace and typographic punctuation.
2. **Section check** - the section label the quote is attributed to exists in that document.
3. **Coverage check** - every document in the manifest is accounted for with a verified
   quote. "Irrelevant" is a claim that must be proved (e.g. a parking-only amendment), never
   a silent skip. An unreadable document blocks the whole calendar.
4. **Precedence check** - the item's governing document must be the latest executed document
   among the sources listed. If two sources in the latest group disagree, the item is
   refused: no guessing.
5. **Arithmetic check** - for dates, the deadline is recomputed in code from the quoted
   anchor date minus the quoted lead time and must equal the proposed date.

If 1, 2, 4 or 5 fail: no value for that item, a `CONFLICT` or `REJECTED` record, exit `2`.
If 3 fails: no calendar at all, exit `3`.

## How Savant is used

- Model: `subq-savant-latest`, via the SubQ API at `https://api.subq.ai/v1` with the OpenAI
  SDK (`web/lib/savant.ts` in the app, `notice_ready/savant.py` in the reference CLI).
- One request per case: all documents in the context (text inline, PDFs as `file` parts), the
  manifest, and the extraction schema.
- **Savant does** the long-context reading: every page of every document, finding the
  clauses, quoting them, listing every source it found, and proposing a value.
- **Savant does not** decide the outcome. Precedence, coverage and date arithmetic are
  computed deterministically by `notice_ready/gate.py`. A model that invents a quote or
  forgets an amendment cannot get past the gate.

## Quickstart

```bash
cd notice-ready
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # then set SUBQ_API_KEY
```

Offline demo (no API key, replays the recorded Savant proposals):

```bash
python -m notice_ready run examples/case-001 --offline
```

Live run on Savant:

```bash
python -m notice_ready run examples/case-001
```

A live run can legitimately end in refusals: the gate is stricter than the model, and a
refusal is a result, not a crash. `out/findings.json` shows what Savant proposed next to
what the gate accepted.

A live Savant run of `case-001` verified all five items (deadline `2028-06-30`, both notice
addresses, method and premises) - the same values as the offline fixture.

Run everything:

```bash
for case in case-001 case-002 case-003 case-004; do
  python -m notice_ready run examples/$case --offline
done
python -m unittest discover -s tests
```

### The web app

The Next.js app in `web/` is the interactive version: case list, verified items, refusals, the
document ledger and cross-lease duplicates, plus a JSON API.

```bash
cd web
npm install
cp .env.example .env.local   # only needed for live Savant runs
npm run sync:cases          # copy the fixtures from ../examples (also runs before dev/test/build)
npm run corpus              # generate the 250-lease portfolio
npm run dev                 # http://localhost:3000
npm test                    # 14 tests: unit, golden cases, portfolio
npm run build
```

API:

- `POST /api/run` with `{"caseId": "case-001"}` replays the offline findings through the gate.
  Add `"mode": "live"` to have Savant extract the case first (minutes, needs `SUBQ_API_KEY`).
- `POST /api/run` with `{"documents": [{"path": "lease.md", "executed": "2020-07-01", "text": "..."}], "mode": "live"}`
  runs your own documents (the playground page at `/play` does this).
- `GET /api/calendar/<caseId>` downloads the verified dates as an `.ics` calendar with a
  90-day reminder alarm.

A live portfolio run is a very large request; the app caps the route at 300 seconds
(`maxDuration`).

The portfolio (`/cases/portfolio-001`) is 250 leases and 639 documents in one context
(~571k tokens): 6 notice-changing amendments planted at the end of the corpus, 7
body-vs-Exhibit-F conflicts, and 6 premises leased twice with different deadlines. Its
offline findings are a replay fixture generated from the corpus ground truth, not a
recorded model run; live mode runs Savant over the same corpus.

## The demo corpus

| Case | Shows | Exit |
| --- | --- | --- |
| `case-001` | The full chain: term, option, two notice addresses, method, one irrelevant amendment | `0` |
| `case-002` | Body says nine months, Exhibit F says 180 days, no precedence clause | `2` |
| `case-003` | Savant proposes a lead time whose quote does not exist in the lease | `2` |
| `case-004` | An amendment is an image-only scan; nothing may be published until it is read | `3` |
| `portfolio-001` | 250 leases, 639 documents, ~571k tokens; needles, conflicts and cross-lease duplicates | `2` |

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

A tenant who trusted the base lease would think the deadline is six months later than it is.

### case-002 - the conflict

One sublease, term ending 2030-03-31. Section 3.2 says "not less than nine (9) months";
Exhibit F says "at least one hundred eighty (180) days". Both quotes verify; both are
operative; there is no precedence clause. The gate refuses:

```
refused  renewal_notice  conflict: two operative lead-time sources dated 2021-04-01
         disagree; no precedence clause resolves them
```

The two reads are 94 days apart: following Exhibit F would leave you 94 days late.

### case-003 - the phantom quote

Savant proposes a 90-day lead time quoted as "Landlord shall provide Tenant ninety (90)
days prior written notice". That sentence is nowhere in the lease. The gate rejects it:

```
refused  renewal_notice  rejected: lead: quote not found in lease.md
```

### case-004 - the unread amendment

The lease is readable; `amendment-3.md` is an image-only scan. Savant marks it `unread`
instead of guessing, and the gate refuses to publish anything:

```
coverage  amendment-3.md: unread - image-only scan; no text layer could be extracted,
          so its effect on the notice period is unknown
no calendar published
```

A calendar missing one amendment is worse than no calendar, because it looks complete.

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
  gate.py
    normalize(text)
    quote in document?        section in document?
    governing source == latest executed source?
    latest group agrees?      date == anchor - lead (recomputed)?
    every document accounted for with verified evidence?
        |
        v
  calendar.md  proofs.json  conflicts.md    exit 0 | 2 | 3
```

## Repo layout

```
notice-ready/
  notice_ready/        Python reference gate and CLI
    gate.py              deterministic checks (quotes, precedence, arithmetic, coverage)
    savant.py            SubQ API extraction
    render.py            calendar, proofs and conflicts output
    cli.py               `python -m notice_ready run <case> [--offline]`
  examples/            the four canonical cases
    case-001/            full chain
    case-002/            unresolved conflict
    case-003/            phantom quote
    case-004/            unreadable amendment
  tests/
    test_gate.py
  web/                 Next.js app (the interactive demo)
    app/                 case pages and /api/run
    lib/                 TypeScript gate, portfolio cross-check, renderers
    scripts/             portfolio generator, case sync
    tests/               unit, golden-case and portfolio tests
```

## Limits - what this does not claim

- The gate cannot prove Savant found **every** clause. It proves that every claim is
  quoted, that every document was accounted for, and that the math and precedence are
  right. Clause recall is the model's job; the gate is the audit trail.
- Precedence is ordered by execution date. A document can be signed earlier but effective
  later (a side letter, an estoppel). When the latest group disagrees, the gate refuses and
  a human resolves it.
- Section labels are checked as text, not page numbers. Page-level citation is displayed
  from the extractor but not yet verified.
- Scanned documents must be OCR'd upstream; the gate treats unreadable input as a
  blocker, not a guess.
- Not legal advice.

## Roadmap

- Page-level quote verification for PDFs.
- Notice packet export: the verified fields dropped into a ready-to-send notice letter.
- Live portfolio runs recorded and replayed (today the portfolio findings are a generated
  replay fixture).

## License

MIT
