const { titleSlide, appSlide, docSlide, checksSlide, page } = require("./slides");

const C = {
  amber: (s) => `<span class="amber">${s}</span>`,
  green: (s) => `<span class="green">${s}</span>`,
  bold: (s) => `<b>${s}</b>`,
};

function compareSlide(caption) {
  return page(
    "01 · the costly problem",
    `<div class="compare">
      <div class="read old"><span class="label">Base lease only</span><span class="date">2028-12-30</span><span class="why">six months before term end</span></div>
      <div class="arrow">&rarr;</div>
      <div class="read new"><span class="label">Verified after amendments</span><span class="date">2028-06-30</span><span class="why">twelve months before term end</span></div>
    </div>`,
    caption,
  );
}

function flowSlide() {
  return page(
    "02 · what NoticeReady does",
    `<div class="flow-wrap">
      <div class="flow">
        <div class="node">Documents</div><span class="arrow">&rarr;</span>
        <div class="node accent">Savant</div><span class="arrow">&rarr;</span>
        <div class="node">Verification gate</div><span class="arrow">&rarr;</span>
        <div class="node green">Calendar</div>
      </div>
      <div class="flow-sub">The model finds the evidence. Code decides what can be trusted.</div>
    </div>`,
    "NoticeReady reads the lease and every amendment with SubQ Savant, then subjects every proposed result to a deterministic gate.",
  );
}

function filesSlide() {
  return page(
    "07 · the outputs",
    `<div class="files">
      <div class="file"><code>calendar.md</code><p>The verified dates, quotes and arithmetic, for people.</p></div>
      <div class="file"><code>proofs.json</code><p>The same result as machine-readable proof.</p></div>
      <div class="file"><code>conflicts.md</code><p>Every refused item and the reason, for review.</p></div>
      <div class="file"><code>findings.json</code><p>Exactly what the model proposed, kept for audit.</p></div>
    </div>`,
    "Verified results ship as a readable calendar, machine-checkable proofs, conflict reports and extraction findings.",
  );
}

function icsSlide() {
  return page(
    "07 · the outputs",
    `<div class="code-card">
      <div class="dim">BEGIN:VCALENDAR</div>
      <div class="dim">VERSION:2.0</div>
      <div>BEGIN:VEVENT</div>
      <div class="grn">UID:case-001-renewal_notice@noticeready</div>
      <div class="grn">DTSTART;VALUE=DATE:20280630</div>
      <div>SUMMARY:Lease notice deadline: Renewal option notice deadline</div>
      <div>BEGIN:VALARM</div>
      <div class="warm">TRIGGER:-P90D</div>
      <div>ACTION:DISPLAY</div>
      <div>END:VALARM</div>
      <div>END:VEVENT</div>
      <div class="dim">END:VCALENDAR</div>
    </div>`,
    "Verified dates export to a calendar with a 90-day reminder - a reminder, not the deadline itself.",
  );
}

function closingSlide() {
  return page(
    "08 · closing",
    `<div class="closing">
      <p class="logo">NoticeReady</p>
      <p class="tag">AI reads the lease. Code verifies the notice.</p>
      <p class="repo">github.com/orjinameh/notice-ready</p>
    </div>`,
    "Because a lease deadline should be verified before it becomes a calendar event.",
  );
}

const deck = [
  {
    id: "problem",
    duration: 6,
    html: titleSlide(
      "01 · the costly problem",
      "Commercial lease · renewal option",
      "A renewal option can be worth millions.",
      `But it&rsquo;s only useful if the notice reaches ${C.bold("the right address")}, by ${C.bold("the right method")}, before ${C.bold("the actual deadline")}.`,
    ),
  },
  { id: "deadline-moved", duration: 8, html: compareSlide("And that deadline might not be in the original lease anymore.") },
  {
    id: "did-your-abstract",
    duration: 6,
    html: titleSlide(
      "01 · the costly problem",
      "Lease administration",
      "The deadline changed.<br><span class='thin'>Did your lease abstract?</span>",
      "An abstract that captured the option but not the notice deadline is how tenants lose rights they paid for.",
    ),
  },

  {
    id: "app-home",
    duration: 7,
    html: appSlide("02 · what NoticeReady does", "home-top", "NoticeReady reads the lease and every amendment using SubQ Savant.", [0, 790]),
  },
  { id: "flow", duration: 11, html: flowSlide() },

  {
    id: "doc-lease",
    duration: 9,
    html: docSlide(
      "03 · the amendment chain",
      "case-001/lease.md",
      "the original lease",
      `<p class="sec">Section 3.1 - Term</p>
       <p>The Term shall commence on July 1, 2020 and shall expire on <mark>June 30, 2029</mark>, unless earlier terminated or extended as provided herein.</p>
       <p class="sec">Section 3.2 - Renewal Option</p>
       <p>Tenant may extend the Term for one (1) additional period of five (5) years, provided that Tenant delivers written notice to Landlord not less than <mark>six (6) months</mark> prior to the expiration of the Term.</p>`,
      "The original lease: the term ends June 30, 2029, and notice is due six months before.",
      `<span class="chip">base lease</span>`,
    ),
  },
  {
    id: "doc-amendment-1",
    duration: 10,
    html: docSlide(
      "03 · the amendment chain",
      "case-001/amendment-1.md",
      "executed March 1, 2026",
      `<p class="sec">Section 2 - Renewal Notice Period</p>
       <p>Section 3.2 of the Lease is amended by deleting six (6) months and inserting <mark>twelve (12) months</mark> in its place.</p>
       <p class="sec">Section 3 - Tenant Notice Address</p>
       <p>Section 9.2 of the Lease is amended to provide that notices to Tenant shall be delivered to <mark class="green">88 Greenwich Street, 20th Floor, New York, NY 10006, Attention: Legal Department</mark>.</p>
       <p class="sec">Section 4 - Landlord Notice Address</p>
       <p>Section 9.1 of the Lease is amended by replacing the Landlord notice address with <mark class="green">Harbor Property Management LLC, 1 Harbor Plaza, 12th Floor, Stamford, CT 06901</mark>.</p>`,
      "A later amendment: twelve months, and both notice addresses change.",
      `<span class="chip">amendment 1</span>`,
    ),
  },
  {
    id: "doc-amendment-2",
    duration: 6,
    html: docSlide(
      "03 · the amendment chain",
      "case-001/amendment-2.md",
      "executed August 1, 2026",
      `<p class="sec">Section 1 - Parking</p>
       <p>Section 4.5 of the Lease is amended to <mark>increase Tenant's reserved parking spaces from twelve (12) to fourteen (14)</mark>. No other term of the Lease is modified.</p>`,
      "A parking-only amendment. It still has to be read and accounted for.",
      `<span class="chip">amendment 2</span>`,
    ),
  },

  {
    id: "checks-intro",
    duration: 5,
    html: titleSlide(
      "04 · the verification gate",
      "The differentiator",
      "Five checks before any date is published.",
      "Every proposed date, address and method goes through the same gate.",
    ),
  },
  { id: "check-1", duration: 6, html: checksSlide(0, "First: the quote must exist in the document it cites.") },
  { id: "check-2", duration: 6, html: checksSlide(1, "Second: the section it points to must exist too.") },
  { id: "check-3", duration: 6, html: checksSlide(2, "Third: every document must be accounted for - even the irrelevant ones.") },
  { id: "check-4", duration: 6, html: checksSlide(3, "Fourth: the newest controlling document wins. If the newest ones disagree, no date.") },
  { id: "check-5", duration: 6, html: checksSlide(4, "Fifth: the date is recomputed in code from the quoted anchor and lead time.") },
  {
    id: "no-evidence",
    duration: 4,
    html: titleSlide(
      "04 · the verification gate",
      "The rule",
      "No evidence.<br><span class='thin'>No verified date.</span>",
      "If the evidence fails, the value is rejected. If a document is unreadable, the whole calendar is blocked.",
    ),
  },

  {
    id: "app-verified",
    duration: 8,
    html: appSlide("05 · the verified result", "case-001-verified", "This case passes: five items verified, each with its source.", [0, 790]),
  },
  {
    id: "verified-deadline",
    duration: 8,
    html: compareSlide("The verified deadline is June 30, 2028 - six months earlier than the base-lease answer."),
  },
  {
    id: "app-addresses",
    duration: 7,
    html: appSlide(
      "05 · the verified result",
      "case-001-top",
      "Both notice addresses and the permitted delivery method are verified too - email is not permitted.",
      [0, 790],
    ),
  },

  {
    id: "refusal-intro",
    duration: 4,
    html: titleSlide(
      "06 · when it refuses",
      "The core capability",
      "And when the evidence doesn&rsquo;t hold up?",
      "Refusal is a feature, not an error screen.",
    ),
  },
  {
    id: "refuse-conflict",
    duration: 9,
    html: appSlide("06 · when it refuses", "case-002-top", "Conflict: the body says nine months, Exhibit F says 180 days. No date is published.", [0, 790]),
  },
  {
    id: "refuse-phantom",
    duration: 9,
    html: appSlide("06 · when it refuses", "case-003-top", "A quote that cannot be found in the lease is rejected.", [0, 790]),
  },
  {
    id: "refuse-unreadable",
    duration: 10,
    html: appSlide("06 · when it refuses", "case-004-top", "An unreadable amendment blocks the entire calendar.", [0, 790]),
  },

  { id: "files", duration: 8, html: filesSlide() },
  { id: "ics", duration: 7, html: icsSlide() },
  { id: "closing", duration: 10, html: closingSlide() },
];

module.exports = deck;

// Retimed to the generated narration (voice/*.wav, see narration.json) so every
// line fits its slot with a little room. Total: 177s.
const RETIME = {
  problem: 4,
  "deadline-moved": 8,
  "did-your-abstract": 7,
  "app-home": 6,
  flow: 10,
  "doc-lease": 8,
  "doc-amendment-1": 7,
  "doc-amendment-2": 9,
  "checks-intro": 7,
  "check-1": 5,
  "check-2": 5,
  "check-3": 5,
  "check-4": 5,
  "check-5": 5,
  "no-evidence": 4,
  "app-verified": 6,
  "verified-deadline": 12,
  "app-addresses": 9,
  "refusal-intro": 5,
  "refuse-conflict": 9,
  "refuse-phantom": 6,
  "refuse-unreadable": 11,
  files: 9,
  ics: 7,
  closing: 8,
};
for (const slide of deck) slide.duration = RETIME[slide.id] ?? slide.duration;
