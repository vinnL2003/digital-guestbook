export interface RenderQrPosterOptions {
    qrCanvas: HTMLCanvasElement;
    targetType: 'check-in' | 'check-out' | 'welcome';
    customUrl: string;
    subtitleText?: string;
    unitLogoUrl?: string | null;
}

const FONT_FAMILY = '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif';

function loadImage(src: string): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
}

function drawRoundedRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
}

function wrapTextLines(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
): string[] {
    const words = text.trim().split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        if (ctx.measureText(testLine).width <= maxWidth) {
            currentLine = testLine;
        } else {
            if (currentLine) lines.push(currentLine);
            currentLine = word;
        }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
}

function drawCenteredWrappedText(
    ctx: CanvasRenderingContext2D,
    text: string,
    centerX: number,
    startY: number,
    maxWidth: number,
    lineHeight: number,
): number {
    const lines = wrapTextLines(ctx, text, maxWidth);
    let y = startY;
    ctx.textAlign = 'center';
    for (const line of lines) {
        ctx.fillText(line, centerX, y);
        y += lineHeight;
    }
    return y;
}

function drawDashedLine(
    ctx: CanvasRenderingContext2D,
    x1: number,
    x2: number,
    y: number,
) {
    ctx.save();
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.restore();
}

/**
 * Render seluruh desain Poster QR Code PT PLN (Persero) UPT Manado
 * ke dalam canvas resolusi tinggi (1200 x 1680 px) untuk ekspor PNG / PDF.
 */
export async function renderQrPosterCanvas({
    qrCanvas,
    targetType,
    customUrl,
    subtitleText,
    unitLogoUrl,
}: RenderQrPosterOptions): Promise<HTMLCanvasElement> {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
        try {
            await document.fonts.ready;
        } catch {
            // Abaikan jika browser tidak mendukung document.fonts
        }
    }

    const W = 1200;
    const H = 1680;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('Canvas 2D context tidak tersedia.');
    }

    const [logoPln, logoUpt] = await Promise.all([
        loadImage('/images/Logo_PLN.png'),
        loadImage(unitLogoUrl || '/images/Logo_UPT_Manado.png'),
    ]);

    // 1. White Poster Card Base with Clipped Rounded Corners
    ctx.save();
    drawRoundedRectPath(ctx, 0, 0, W, H, 48);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.clip();

    // Top PLN Palette Gradient Strip (#125D72 -> #14A2BA -> #EFE62F)
    const topGradient = ctx.createLinearGradient(0, 0, W, 0);
    topGradient.addColorStop(0, '#125D72');
    topGradient.addColorStop(0.55, '#14A2BA');
    topGradient.addColorStop(1, '#EFE62F');
    ctx.fillStyle = topGradient;
    ctx.fillRect(0, 0, W, 24);
    ctx.restore();

    // Subtle Card Outer Border
    ctx.save();
    drawRoundedRectPath(ctx, 2, 2, W - 4, H - 4, 46);
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    const centerX = W / 2;

    // 2. Dual Logos Header
    const logoY = 90;
    const plnTargetH = 112;
    const uptTargetH = 96;
    const plnW = logoPln ? (logoPln.width / logoPln.height) * plnTargetH : 0;
    const uptW = logoUpt ? (logoUpt.width / logoUpt.height) * uptTargetH : 0;
    const dividerGap = 36;

    if (logoPln && logoUpt) {
        const totalLogoW = plnW + dividerGap * 2 + 3 + uptW;
        const startX = centerX - totalLogoW / 2;

        ctx.drawImage(logoPln, startX, logoY, plnW, plnTargetH);

        const divX = startX + plnW + dividerGap;
        ctx.fillStyle = '#d4d4d8';
        ctx.fillRect(divX, logoY + 14, 3, 84);

        ctx.drawImage(logoUpt, divX + 3 + dividerGap, logoY + (plnTargetH - uptTargetH) / 2, uptW, uptTargetH);
    } else if (logoPln) {
        ctx.drawImage(logoPln, centerX - plnW / 2, logoY, plnW, plnTargetH);
    }

    // 3. Organization Title & Subtitle
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';

    ctx.fillStyle = '#18181b';
    ctx.font = `900 44px ${FONT_FAMILY}`;
    ctx.fillText('PT PLN (PERSERO)', centerX, 274);

    ctx.fillStyle = '#125D72';
    ctx.font = `800 26px ${FONT_FAMILY}`;
    ctx.fillText(subtitleText || 'UNIT PELAKSANA TRANSMISI MANADO', centerX, 314);

    // SINTESA Brand Pill + Full Acronym Subtitle
    const pillLabel = 'SINTESA';
    ctx.font = `900 24px ${FONT_FAMILY}`;
    const pillTextW = ctx.measureText(pillLabel).width;
    const pillW = pillTextW + 72;
    const pillH = 44;
    const pillX = centerX - pillW / 2;
    const pillY = 336;

    ctx.save();
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 22);
    ctx.fillStyle = '#EFE62F';
    ctx.fill();
    ctx.strokeStyle = '#125D72';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#125D72';
    ctx.font = `900 24px ${FONT_FAMILY}`;
    ctx.textBaseline = 'middle';
    ctx.fillText(pillLabel, centerX, pillY + pillH / 2 + 1);
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#14A2BA';
    ctx.font = `700 18px ${FONT_FAMILY}`;
    ctx.fillText('SISTEM INFORMASI TAMU ELEKTRONIK & SECURITY ACCESS', centerX, 408);

    // Top Dashed Divider
    drawDashedLine(ctx, 96, W - 96, 434);

    // 4. Hero Callout
    const heroTitle =
        targetType === 'check-out' ? 'CHECK-OUT KUNJUNGAN' : 'SELAMAT DATANG';
    const heroSubtitle =
        targetType === 'check-out'
            ? 'Pindai (Scan) QR Code di Bawah Ini untuk Menyelesaikan Kunjungan Sebelum Keluar'
            : 'Silakan Pindai (Scan) QR Code di Bawah Ini untuk Mengisi Kehadiran Kunjungan';

    ctx.fillStyle = '#18181b';
    ctx.font = `800 54px ${FONT_FAMILY}`;
    ctx.fillText(heroTitle, centerX, 514);

    ctx.fillStyle = '#0369a1';
    ctx.font = `600 28px ${FONT_FAMILY}`;
    drawCenteredWrappedText(ctx, heroSubtitle, centerX, 566, 860, 40);

    // 5. Large High-Contrast QR Code Box
    const qrBoxSize = 530;
    const qrBoxX = centerX - qrBoxSize / 2;
    const qrBoxY = 640;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 14;
    drawRoundedRectPath(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 42);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 42);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();

    const qrInnerPad = 42;
    const qrDrawSize = qrBoxSize - qrInnerPad * 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
        qrCanvas,
        qrBoxX + qrInnerPad,
        qrBoxY + qrInnerPad,
        qrDrawSize,
        qrDrawSize,
    );
    ctx.restore();

    // Bottom Dashed Divider
    drawDashedLine(ctx, 96, W - 96, 1236);

    // 6. 3-Step Guide
    ctx.fillStyle = '#71717a';
    ctx.font = `700 22px ${FONT_FAMILY}`;
    ctx.fillText(
        targetType === 'check-out'
            ? '3 LANGKAH CHECK-OUT KUNJUNGAN:'
            : '3 LANGKAH MUDAH MENGISI BUKU TAMU:',
        centerX,
        1290,
    );

    const steps = [
        {
            num: '1',
            title: 'Buka Kamera',
            desc: 'Arahkan kamera smartphone ke kode QR',
        },
        {
            num: '2',
            title: targetType === 'check-out' ? 'Input ID Badge' : 'Isi Data & TTD',
            desc:
                targetType === 'check-out'
                    ? 'Masukkan kode tiket dari E-Badge Anda'
                    : 'Isi identitas & goreskan tanda tangan',
        },
        {
            num: '3',
            title: targetType === 'check-out' ? 'Tunjukkan E-Badge' : 'E-Badge Terbit',
            desc:
                targetType === 'check-out'
                    ? 'Perlihatkan status "Checked Out" ke security'
                    : 'Simpan tiket digital sebagai izin masuk',
        },
    ];

    const cardGap = 24;
    const sidePad = 96;
    const cardW = (W - sidePad * 2 - cardGap * 2) / 3;
    const cardH = 198;
    const cardsY = 1320;

    steps.forEach((step, idx) => {
        const cardX = sidePad + idx * (cardW + cardGap);
        const cardCenterX = cardX + cardW / 2;

        ctx.save();
        drawRoundedRectPath(ctx, cardX, cardsY, cardW, cardH, 28);
        ctx.fillStyle = '#fafafa';
        ctx.fill();
        ctx.strokeStyle = '#e4e4e7';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        // Numbered Blue Circle
        ctx.save();
        ctx.beginPath();
        ctx.arc(cardCenterX, cardsY + 46, 26, 0, Math.PI * 2);
        ctx.fillStyle = '#0284c7';
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#ffffff';
        ctx.font = `700 24px ${FONT_FAMILY}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(step.num, cardCenterX, cardsY + 47);

        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#27272a';
        ctx.font = `800 22px ${FONT_FAMILY}`;
        ctx.fillText(step.title, cardCenterX, cardsY + 106);

        ctx.fillStyle = '#71717a';
        ctx.font = `500 18px ${FONT_FAMILY}`;
        drawCenteredWrappedText(ctx, step.desc, cardCenterX, cardsY + 138, cardW - 34, 24);
    });

    // 7. Manual Access Pill & Footnote
    const manualText = `Akses Manual: ${customUrl}`;
    ctx.font = `600 20px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    const maxManualW = W - 192;
    let displayManualText = manualText;
    if (ctx.measureText(displayManualText).width > maxManualW - 48) {
        while (
            displayManualText.length > 20 &&
            ctx.measureText(`${displayManualText}...`).width > maxManualW - 48
        ) {
            displayManualText = displayManualText.slice(0, -1);
        }
        displayManualText = `${displayManualText}...`;
    }

    const manualBoxW = Math.min(maxManualW, ctx.measureText(displayManualText).width + 52);
    const manualBoxH = 44;
    const manualBoxX = centerX - manualBoxW / 2;
    const manualBoxY = 1554;

    ctx.save();
    drawRoundedRectPath(ctx, manualBoxX, manualBoxY, manualBoxW, manualBoxH, 14);
    ctx.fillStyle = '#f4f4f5';
    ctx.fill();
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#52525b';
    ctx.textBaseline = 'middle';
    ctx.fillText(displayManualText, centerX, manualBoxY + manualBoxH / 2 + 1);

    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#a1a1aa';
    ctx.font = `italic 18px ${FONT_FAMILY}`;
    ctx.fillText(
        '*Harap tunjukkan E-Badge digital Anda kepada petugas keamanan / resepsionis saat check-out kepulangan.',
        centerX,
        1634,
    );

    return canvas;
}
