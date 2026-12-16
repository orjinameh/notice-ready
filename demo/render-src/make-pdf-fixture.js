const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(`<html><body style="font-family: Georgia, serif; font-size: 18px; padding: 48px; line-height: 1.5">
    <h1 style="font-size: 24px">OFFICE LEASE</h1>
    <h2 style="font-size: 19px">Section 3.2 - Renewal Option</h2>
    <p>Tenant may extend the Term provided Tenant delivers written notice to Landlord not less than twelve (12) months prior to the expiration of the Term.</p>
    <div style="page-break-before: always"></div>
    <h2 style="font-size: 19px">Section 3.1 - Term</h2>
    <p>The Term shall expire on June 30, 2029, unless earlier terminated as provided herein.</p>
    <h2 style="font-size: 19px">Section 9.1 - Notices to Landlord</h2>
    <p>All notices to Landlord shall be delivered to Harbor Property Management LLC, 450 Park Avenue, New York, NY 10022.</p>
  </body></html>`);
  await page.pdf({ path: process.argv[2], format: "Letter", printBackground: true });
  await browser.close();
  console.log("wrote", process.argv[2]);
})();
