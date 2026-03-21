"""Generador de comprobantes PDF para transacciones Webpay."""

import io
from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle,
    Paragraph,
    Spacer,
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_RIGHT

from .models import Transaction


def generate_receipt_pdf(transaction: Transaction) -> bytes:
    """
    Genera un PDF de comprobante de pago a partir de una transacción.

    Retorna los bytes del PDF.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        topMargin=20 * mm,
        bottomMargin=20 * mm,
        leftMargin=20 * mm,
        rightMargin=20 * mm,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "ReceiptTitle",
        parent=styles["Heading1"],
        alignment=TA_CENTER,
        fontSize=18,
        spaceAfter=6,
    )
    subtitle_style = ParagraphStyle(
        "ReceiptSubtitle",
        parent=styles["Normal"],
        alignment=TA_CENTER,
        fontSize=10,
        textColor=colors.grey,
        spaceAfter=16,
    )
    label_style = ParagraphStyle(
        "Label",
        parent=styles["Normal"],
        fontSize=9,
        textColor=colors.grey,
    )
    value_style = ParagraphStyle(
        "Value",
        parent=styles["Normal"],
        fontSize=10,
        fontName="Helvetica-Bold",
    )
    total_style = ParagraphStyle(
        "Total",
        parent=styles["Normal"],
        fontSize=14,
        fontName="Helvetica-Bold",
        alignment=TA_RIGHT,
    )

    elements = []

    # ── Header ───────────────────────────────────────────────────────
    elements.append(Paragraph("Comprobante de Pago", title_style))
    elements.append(Paragraph("Webpay Plus - Transbank", subtitle_style))
    elements.append(Spacer(1, 8))

    # ── Info de la transacción ────────────────────────────────────────
    status_text = "APROBADA" if transaction.status == "AUTHORIZED" else transaction.status
    tx_date = (
        transaction.transaction_date.strftime("%d/%m/%Y %H:%M:%S")
        if transaction.transaction_date
        else datetime.utcnow().strftime("%d/%m/%Y %H:%M:%S")
    )

    info_data = [
        ["Orden de compra:", transaction.buy_order],
        ["Estado:", status_text],
        ["Fecha:", tx_date],
        ["Código de autorización:", transaction.authorization_code or "N/A"],
        ["Tarjeta:", f"**** **** **** {transaction.card_number}" if transaction.card_number else "N/A"],
        ["Tipo de pago:", _payment_type_label(transaction.payment_type)],
        ["Cuotas:", str(transaction.installments_number or 0)],
    ]

    info_table = Table(info_data, colWidths=[140, 300])
    info_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("TEXTCOLOR", (0, 0), (0, -1), colors.grey),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(info_table)
    elements.append(Spacer(1, 16))

    # ── Detalle de productos ─────────────────────────────────────────
    if transaction.items:
        elements.append(Paragraph("Detalle de productos", styles["Heading3"]))
        elements.append(Spacer(1, 4))

        items_data = [["Producto", "SKU", "Cant.", "P. Unit.", "Subtotal"]]
        for item in transaction.items:
            items_data.append([
                item.product_name,
                item.sku,
                str(item.quantity),
                f"${item.unit_price:,}",
                f"${item.subtotal:,}",
            ])

        items_table = Table(items_data, colWidths=[160, 80, 40, 80, 80])
        items_table.setStyle(TableStyle([
            # Header
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E4002B")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 9),
            ("ALIGN", (0, 0), (-1, 0), "CENTER"),
            # Body
            ("FONTSIZE", (0, 1), (-1, -1), 9),
            ("ALIGN", (2, 1), (-1, -1), "RIGHT"),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            # Grid
            ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
            # Alternate row colors
            *[
                ("BACKGROUND", (0, i), (-1, i), colors.HexColor("#F9FAFB"))
                for i in range(2, len(items_data), 2)
            ],
        ]))
        elements.append(items_table)
        elements.append(Spacer(1, 8))

    # ── Total ────────────────────────────────────────────────────────
    elements.append(Spacer(1, 8))
    elements.append(
        Paragraph(f"Total: ${transaction.amount:,} CLP", total_style)
    )
    elements.append(Spacer(1, 24))

    # ── Footer ───────────────────────────────────────────────────────
    footer_style = ParagraphStyle(
        "Footer",
        parent=styles["Normal"],
        alignment=TA_CENTER,
        fontSize=8,
        textColor=colors.grey,
    )
    elements.append(Paragraph(
        "Este comprobante es un documento de respaldo de su transacción. "
        "Conserve este documento para cualquier consulta o reclamo.",
        footer_style,
    ))
    elements.append(Spacer(1, 4))
    elements.append(Paragraph(
        f"Generado el {datetime.utcnow().strftime('%d/%m/%Y %H:%M:%S')} UTC",
        footer_style,
    ))

    doc.build(elements)
    return buffer.getvalue()


def _payment_type_label(code: str | None) -> str:
    """Convierte el código de tipo de pago a etiqueta legible."""
    labels = {
        "VD": "Débito",
        "VN": "Crédito sin cuotas",
        "VC": "Crédito con cuotas",
        "SI": "Sin cuotas (3 cuotas sin interés)",
        "S2": "Sin cuotas (2 cuotas sin interés)",
        "NC": "N cuotas sin interés",
        "VP": "Prepago",
    }
    return labels.get(code or "", code or "N/A")
