
import { FastifyReply, FastifyRequest } from "fastify";
import puppeteer, { Browser } from "puppeteer";
import { PDF_TEMPLATE } from "../constant/pdf.constant";


class PdfController {
    async generatePdf(req: FastifyRequest, reply: FastifyReply) {
        let browser: Browser | null = null;

        try {
            const data = req.body as any;
            let html = PDF_TEMPLATE;

            Object.keys(data).forEach((key) => {
                html = html.replace(new RegExp(`{{${key}}}`, "g"), data[key]);
            });

            browser = await puppeteer.launch({ headless: true });
            const page = await browser.newPage();

            await page.setContent(html, { waitUntil: "networkidle0" });

            const pdfBuffer = await page.pdf({
                format: "A4",
                printBackground: true,
                margin: { top: 10, bottom: 10, left: 10, right: 10 },
            });
            reply.header("Content-Type", "application/pdf");
            reply.header("Content-Disposition", "attachment; filename=payslip.pdf");

            return reply.send(pdfBuffer);

        } catch (error) {
            console.error("PDF generation error:", error);

            return reply.status(500).send({
                message: "Error generating payslip PDF",
                error: (error as Error).message,
            });

        }
    }
}

export default new PdfController();