import { NextResponse } from "next/server";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import fs from "fs";
import { marked } from "marked";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // content অথবা htmlContent দুটোকেই হ্যান্ডেল করা হয়েছে
    const {
      noticeNo,
      subject,
      content,
      htmlContent,
      onulipi,
      isApproved,
      approvalText,
      signatoryName,
      signatoryRole,
      signatorySignature,
      date,
    } = body || {};

    const rawContent = content || htmlContent;

    // 1. Validation Check (Fixes 400 Bad Request Error)
    if (!subject || !rawContent) {
      return NextResponse.json(
        { success: false, error: "Subject and content are required" },
        { status: 400 }
      );
    }

    // Markdown content-কে HTML-এ রূপান্তর
    const formattedContent = marked.parse(rawContent);

    // 2. Full HTML Template matching NoticePreview exactly
    const fullHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @page {
              size: A4;
              margin: 0;
            }
            body {
              font-family: 'Times New Roman', Times, serif;
              background-color: #ffffff;
              color: #111827;
              margin: 0;
              padding: 0;
            }
          </style>
        </head>
        <body class="p-12 min-h-screen flex flex-col justify-between text-xs relative">
          
          <!-- Center Watermark Logo -->
          <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0.08; pointer-events: none; z-index: 0;">
            <img src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/image/neucc.jpg" style="width: 320px; height: 320px; object-fit: contain;" />
          </div>

          <!-- Main Body Content -->
          <div style="position: relative; z-index: 10;">
            <!-- Official Pad Header -->
            <div style="border-bottom: 2px solid #6b7280; padding-bottom: 6px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; text-align: center;">
              <!-- Left Bengali Text -->
              <div style="text-align: left; line-height: 1.2;">
                <h3 style="font-weight: bold; font-size: 13px; margin: 0;">কম্পিউটার ক্লাব</h3>
                <p style="font-size: 11px; margin: 0; color: #374151;">সিএসই বিভাগ</p>
                <p style="font-size: 11px; margin: 0; color: #374151;">নেত্রকোনা বিশ্ববিদ্যালয়</p>
                <p style="font-size: 10px; margin: 0; color: #4b5563;">নেত্রকোনা- ২৪০০</p>
              </div>

              <!-- Middle Logos -->
              <div style="display: flex; align-items: center; gap: 12px;">
                <img src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/image/Logo-NeU-jpg.jpg" style="height: 50px; object-fit: contain;" />
                <img src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/image/neucc.jpg" style="height: 70px; object-fit: contain;" />
              </div>

              <!-- Right English Text -->
              <div style="text-align: right; line-height: 1.2;">
                <h3 style="font-weight: bold; font-size: 13px; margin: 0; text-transform: uppercase;">Computer Club</h3>
                <p style="font-size: 11px; margin: 0; color: #374151;">CSE Department</p>
                <p style="font-size: 11px; margin: 0; color: #374151;">Netrokona University</p>
                <p style="font-size: 10px; margin: 0; color: #4b5563;">Netrokona-2400</p>
              </div>
            </div>

            <!-- Rec No & Date -->
            <div style="display: flex; justify-content: space-between; font-family: monospace; font-size: 11px; color: #4b5563; margin-bottom: 20px;">
              <span>Rec. No: ${noticeNo || "NEU-CSE-CC/GA/2026/DRAFT"}</span>
              <span>Date: ${date || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })}</span>
            </div>

            <!-- Subject -->
            <div style="margin-bottom: 20px;">
              <p style="font-weight: bold; font-size: 14px; margin: 0;">
                Subject: ${subject}
              </p>
            </div>

            <!-- Body Text -->
            <div style="line-height: 1.6; font-size: 12px; color: #1f2937;">
              ${formattedContent}
            </div>
          </div>

          <!-- Bottom Section: Signatory & Onulipi -->
          <div style="position: relative; z-index: 10; margin-top: 40px;">
            <div style="display: flex; flex-direction: column; align-items: flex-end;">
              <div style="width: 210px; text-align: center;">
                ${
                  isApproved && approvalText
                    ? `<p style="font-size: 11px; font-weight: 600; font-style: italic; margin-bottom: 12px; color: #1f2937;">${approvalText}</p>`
                    : ""
                }
                
                <!-- Digital Signature Image -->
                <div style="height: 55px; display: flex; align-items: center; justify-content: center; margin-bottom: 4px;">
                  ${
                    signatorySignature
                      ? `<img src="${signatorySignature}" style="max-height: 55px; width: auto; object-fit: contain;" />`
                      : ""
                  }
                </div>

                <p style="font-size: 10px; font-family: monospace; color: #6b7280; margin: 4px 0; border-top: 1px dashed #e5e7eb; padding-top: 2px;">
                  ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, "-")}
                </p>

                <!-- Name & Role -->
                <div style="border-top: 1px solid #9ca3af; padding-top: 6px;">
                  <p style="font-weight: bold; font-size: 12px; margin: 0;">${signatoryName || "Authorized Signatory"}</p>
                  <p style="font-size: 11px; color: #4b5563; margin: 0;">${signatoryRole || "Executive Member"}</p>
                  <p style="font-size: 10px; color: #065f46; font-weight: 600; margin-top: 2px;">NEU Computer Club</p>
                </div>
              </div>
            </div>

            <!-- Onulipi Section -->
            ${
              onulipi
                ? `
              <div style="margin-top: 24px; font-size: 11px;">
                <p style="font-weight: bold; color: #111827; margin-bottom: 4px;">Copy for Kind Information and Necessary Action (Not in the order of seniority):</p>
                <div style="padding-left: 12px; white-space: pre-line; color: #374151; font-family: monospace; line-height: 1.5;">
                  ${onulipi}
                </div>
              </div>
            `
                : ""
            }
          </div>

        </body>
      </html>
    `;

    // 3. Executable Path Handling for Local vs Production (Linux / Serverless)
    const isLocal = process.env.NODE_ENV === "development";
    let executablePath = "";

    if (isLocal) {
      const possiblePaths = [
        "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe",
        "C:\\Program Files (x86)\\BraveSoftware\\Brave-Browser\\Application\\brave.exe",
        "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
        "/usr/bin/brave-browser",
        "/usr/bin/brave",
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/usr/bin/google-chrome",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
      ];

      executablePath = possiblePaths.find((p) => fs.existsSync(p)) || "";

      if (!executablePath) {
        return NextResponse.json(
          {
            success: false,
            error: "Brave, Chrome or Chromium browser was not found on your local system path.",
          },
          { status: 500 }
        );
      }
    } else {
      executablePath = await chromium.executablePath();
    }

    // 4. Puppeteer Launch
    const browser = await puppeteer.launch({
      args: isLocal ? ["--no-sandbox", "--disable-setuid-sandbox"] : chromium.args,
      defaultViewport: { width: 1280, height: 800 },
      executablePath,
      headless: true,
    });

    const page = await browser.newPage();
    
    // networkidle0 ব্যবহার করা হয়েছে যাতে Cloudinary-র Signature Image টি শতভাগ লোড হওয়ার পরই PDF তৈরি হয়
    await page.setContent(fullHtml, { waitUntil: "load" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" },
    });

    await browser.close();

    return new NextResponse(Buffer.from(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Notice_${Date.now()}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error("Puppeteer PDF Error Details:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to generate server PDF" },
      { status: 500 }
    );
  }
}