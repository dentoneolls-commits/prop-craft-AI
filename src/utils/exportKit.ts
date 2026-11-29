import { jsPDF } from 'jspdf';
import { FullPropertyKit } from '../types/propcraft';

export function downloadWelcomeBookPdf(kit: FullPropertyKit) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 48;
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - margin * 2;
  let y = 54;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 54) {
      doc.addPage();
      y = 54;
    }
  };

  const addHeading = (title: string) => {
    ensureSpace(36);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 8;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 18;
  };

  const addParagraph = (text: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    lines.forEach((line) => {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += 15;
    });
    y += 8;
  };

  const addList = (items: string[], numbered = false) => {
    items.forEach((item, idx) => {
      const prefix = numbered ? `${idx + 1}. ` : '• ';
      addParagraph(`${prefix}${item}`);
    });
  };

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 96, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  const title =
    kit.input.propertyTitle ||
    `${kit.input.propertyType} — ${kit.input.location}`;
  doc.text(title, margin, 44);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(167, 243, 208);
  doc.text(
    `Guest Welcome Book & House Rules · ${kit.input.location} · ${kit.input.bedrooms} Bed / ${kit.input.bathrooms} Bath`,
    margin,
    66
  );

  y = 126;

  addHeading('Welcome & Property Overview');
  addParagraph(kit.welcomeBook.propertyOverview);

  addHeading('Wi-Fi & Arrival Instructions');
  addParagraph(kit.welcomeBook.wifiAndCheckInNotes);

  addHeading('House Rules & Stay Guidelines');
  addList(kit.welcomeBook.houseRules, true);

  addHeading('Curated Local Recommendations');
  addList(kit.welcomeBook.localRecommendations);

  addHeading('Departure & Check-Out Checklist');
  addList(kit.welcomeBook.checkOutChecklist, true);

  addHeading('Complete Listing Reference');
  addParagraph(kit.listingDescriptions.masterDescription);

  const safeSlug = (kit.input.location || 'property')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  doc.save(`propcraft-welcome-book-${safeSlug}.pdf`);
}

export function downloadWordDocument(kit: FullPropertyKit) {
  const title =
    kit.input.propertyTitle ||
    `${kit.input.propertyType} — ${kit.input.location}`;

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');

  const htmlContent = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
<body style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.55;">
  <h1>${escapeHtml(title)}</h1>
  <p><strong>Location:</strong> ${escapeHtml(kit.input.location)} | <strong>Specs:</strong> ${kit.input.bedrooms} Bed / ${kit.input.bathrooms} Bath</p>
  <hr/>
  <h2>1. High-Converting Property Listing Descriptions</h2>
  <h3>Airbnb Search Title</h3>
  <p>${escapeHtml(kit.listingDescriptions.airbnbTitle)}</p>
  <h3>Airbnb / Booking.com Summary</h3>
  <p>${escapeHtml(kit.listingDescriptions.airbnbSummary)}</p>
  <h3>Master Editorial Description</h3>
  <p>${escapeHtml(kit.listingDescriptions.masterDescription)}</p>
  <h3>Zillow / MLS Listing</h3>
  <p>${escapeHtml(kit.listingDescriptions.zillowListing)}</p>
  <h3>BuyRentKenya &amp; Property24 Copy</h3>
  <p>${escapeHtml(kit.listingDescriptions.buyRentKenyaAndProperty24)}</p>

  <h2>2. Social Media Marketing Kit</h2>
  <h3>Instagram Caption</h3>
  <p>${escapeHtml(kit.socialMediaKit.instagramCaption)}</p>
  <h3>TikTok / Reels Script</h3>
  <p>${escapeHtml(kit.socialMediaKit.tiktokScriptAndCaption)}</p>
  <h3>Facebook Post</h3>
  <p>${escapeHtml(kit.socialMediaKit.facebookPost)}</p>
  <p><strong>Hashtags:</strong> ${escapeHtml(kit.socialMediaKit.hashtags.join(' '))}</p>

  <h2>3. Guest Welcome Book &amp; House Rules</h2>
  <p>${escapeHtml(kit.welcomeBook.propertyOverview)}</p>
  <h3>Wi-Fi &amp; Check-In</h3>
  <p>${escapeHtml(kit.welcomeBook.wifiAndCheckInNotes)}</p>
  <h3>House Rules</h3>
  <ol>${kit.welcomeBook.houseRules.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ol>
  <h3>Local Recommendations</h3>
  <ul>${kit.welcomeBook.localRecommendations.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
  <h3>Check-Out Checklist</h3>
  <ol>${kit.welcomeBook.checkOutChecklist.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ol>

  <h2>4. Pre-Screening &amp; Reply Scripts</h2>
  <h3>Pre-Screening Questions</h3>
  <ol>${kit.inquiryScripts.preScreeningQuestions.map((q) => `<li>${escapeHtml(q)}</li>`).join('')}</ol>
  <h3>High-Intent Guest Reply</h3>
  <p>${escapeHtml(kit.inquiryScripts.highIntentGuestReply)}</p>
  <h3>Long-Term Tenant Reply</h3>
  <p>${escapeHtml(kit.inquiryScripts.longTermTenantReply)}</p>
  <h3>Discount Negotiation Reply</h3>
  <p>${escapeHtml(kit.inquiryScripts.discountNegotiationReply)}</p>
</body>
</html>`;

  const blob = new Blob([htmlContent], {
    type: 'application/msword;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `propcraft-marketing-kit-${kit.kitId.slice(0, 8)}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
