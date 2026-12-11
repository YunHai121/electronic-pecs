# -*- coding: utf-8 -*-
"""把 07 号说明文档转成排版良好的 DOCX，再交给 office_convert 转 PDF。"""
import io
import re
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

SRC = r'docs/07_教师意见落实说明_语法卡片_跟读_共创.md'
OUT = r'docs/07_教师意见落实说明_语法卡片_跟读_共创.docx'

DARK = RGBColor(0x0F, 0x1F, 0x33)
MUTED = RGBColor(0x4A, 0x5A, 0x6E)
BLUE = RGBColor(0x0B, 0x63, 0xCE)

doc = Document()
sec = doc.sections[0]
sec.page_width = Cm(21.0)
sec.page_height = Cm(29.7)
sec.left_margin = Cm(2.0)
sec.right_margin = Cm(2.0)
sec.top_margin = Cm(2.0)
sec.bottom_margin = Cm(1.8)

style = doc.styles['Normal']
style.font.name = 'Microsoft YaHei'
style.font.size = Pt(10.5)
style.font.color.rgb = DARK
style.element.rPr.rFonts.set(qn('w:eastAsia'), 'Microsoft YaHei')
style.paragraph_format.line_spacing = 1.35
style.paragraph_format.space_after = Pt(4)


def set_run(run, size=10.5, bold=False, color=DARK, font='Microsoft YaHei'):
    run.font.name = font
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    run._element.rPr.rFonts.set(qn('w:eastAsia'), font)


def add_rich(p, text, size=10.5, color=DARK, base_bold=False):
    """支持 **bold**、*italic*、`code`、[text](link) 的极简行内解析。"""
    text = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'\1', text)
    tokens = re.split(r'(\*\*.+?\*\*|`.+?`|\*[^*\n]+\*)', text)
    for t in tokens:
        if not t:
            continue
        if t.startswith('**') and t.endswith('**') and len(t) > 4:
            r = p.add_run(t[2:-2])
            set_run(r, size, True, color)
        elif t.startswith('*') and t.endswith('*') and len(t) > 2:
            r = p.add_run(t[1:-1])
            set_run(r, size, base_bold, color)
            r.font.italic = True
        elif t.startswith('`') and t.endswith('`') and len(t) > 2:
            r = p.add_run(t[1:-1])
            set_run(r, size - 0.5, base_bold, RGBColor(0x9A, 0x34, 0x12), 'Consolas')
        else:
            r = p.add_run(t)
            set_run(r, size, base_bold, color)


def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), hexcolor)
    tcPr.append(shd)


def add_table(rows):
    header = [c.strip() for c in rows[0].strip().strip('|').split('|')]
    body = []
    for line in rows[2:]:
        if line.strip().startswith('|'):
            body.append([c.strip() for c in line.strip().strip('|').split('|')])
    ncols = len(header)
    table = doc.add_table(rows=1, cols=ncols)
    table.style = 'Table Grid'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    hdr = table.rows[0].cells
    trPr = table.rows[0]._tr.get_or_add_trPr()
    tbl_header = OxmlElement('w:tblHeader')
    tbl_header.set(qn('w:val'), 'true')
    trPr.append(tbl_header)
    for i, h in enumerate(header):
        hdr[i].text = ''
        p = hdr[i].paragraphs[0]
        add_rich(p, h, 9.5)
        for r in p.runs:
            r.font.bold = True
            r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        shade(hdr[i], '0F1F33')
    for row in body:
        new_row = table.add_row()
        cells = new_row.cells
        trPr2 = new_row._tr.get_or_add_trPr()
        cant = OxmlElement('w:cantSplit')
        cant.set(qn('w:val'), 'true')
        trPr2.append(cant)
        for i in range(ncols):
            val = row[i] if i < len(row) else ''
            cells[i].text = ''
            p = cells[i].paragraphs[0]
            p.paragraph_format.space_after = Pt(2)
            add_rich(p, val, 9.0, MUTED)
    doc.add_paragraph()


lines = io.open(SRC, encoding='utf-8').read().splitlines()
i = 0
while i < len(lines):
    line = lines[i].rstrip()
    if not line.strip():
        i += 1
        continue
    if line.strip() in ('---', '***', '___'):
        i += 1
        continue
    if line.startswith('```'):
        i += 1
        buf = []
        while i < len(lines) and not lines[i].startswith('```'):
            buf.append(lines[i])
            i += 1
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Cm(0.4)
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(8)
        r = p.add_run('\n'.join(buf))
        set_run(r, 8.5, False, RGBColor(0x1E, 0x29, 0x3B), 'Consolas')
        shade_para = OxmlElement('w:shd')
        shade_para.set(qn('w:val'), 'clear')
        shade_para.set(qn('w:color'), 'auto')
        shade_para.set(qn('w:fill'), 'F1F5F9')
        p._p.get_or_add_pPr().append(shade_para)
        i += 1
        continue
    if line.startswith('|'):
        rows = []
        while i < len(lines) and lines[i].strip().startswith('|'):
            rows.append(lines[i].rstrip())
            i += 1
        add_table(rows)
        continue
    if line.startswith('#'):
        level = len(line) - len(line.lstrip('#'))
        text = line[level:].strip()
        if level == 1:
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(10)
            add_rich(p, text, 20, DARK)
            for r in p.runs:
                r.font.bold = True
        else:
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(12 if level == 2 else 8)
            p.paragraph_format.space_after = Pt(4)
            add_rich(p, text, 14 if level == 2 else 11.5, BLUE if level == 2 else DARK)
            for r in p.runs:
                r.font.bold = True
        i += 1
        continue
    if line.startswith('>'):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Cm(0.4)
        add_rich(p, line.lstrip('> ').strip(), 9.5, MUTED)
        i += 1
        continue
    if re.match(r'^\d+\.\s', line):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Cm(0.5)
        p.paragraph_format.first_line_indent = Cm(-0.5)
        add_rich(p, line.strip(), 10.0)
        i += 1
        continue
    if line.strip().startswith('- '):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Cm(0.5)
        p.paragraph_format.first_line_indent = Cm(-0.4)
        add_rich(p, '• ' + line.strip()[2:], 10.0)
        i += 1
        continue
    p = doc.add_paragraph()
    add_rich(p, line.strip(), 10.5)
    i += 1

doc.save(OUT)
print('saved', OUT)
