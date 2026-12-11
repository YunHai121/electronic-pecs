# -*- coding: utf-8 -*-
"""
电子PECS 项目汇报 PPT 生成脚本 · V4（指导教师意见修订版）
改进主线：汉语语法卡片版本体系 / “请跟着我说”跟读迁移 / 家长共创制卡生态
"""
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.oxml.ns import qn
from lxml import etree

W, H = 13.333, 7.5
FONT = 'Microsoft YaHei'
MONO = 'Consolas'

# ---------------- 主题色 ----------------
INK      = RGBColor(0x0F, 0x1F, 0x33)
INK2     = RGBColor(0x4A, 0x5A, 0x6E)
INK3     = RGBColor(0x7A, 0x8A, 0x9C)
BG       = RGBColor(0xF6, 0xF9, 0xFC)
WHITE    = RGBColor(0xFF, 0xFF, 0xFF)
LINE     = RGBColor(0xDD, 0xE7, 0xF1)
BLUE     = RGBColor(0x0B, 0x63, 0xCE)
BLUE_S   = RGBColor(0xE8, 0xF1, 0xFB)
TEAL     = RGBColor(0x0E, 0x8F, 0x7E)
TEAL_S   = RGBColor(0xE4, 0xF6, 0xF2)
VIOLET   = RGBColor(0x6B, 0x5B, 0xD2)
VIOLET_S = RGBColor(0xEE, 0xEA, 0xFB)
AMBER    = RGBColor(0xC0, 0x74, 0x1A)
AMBER_S  = RGBColor(0xFD, 0xF2, 0xE1)
ROSE     = RGBColor(0xC4, 0x3A, 0x4C)
ROSE_S   = RGBColor(0xFC, 0xEA, 0xEC)
SLATE_S  = RGBColor(0xEE, 0xF2, 0xF6)

prs = pptx.Presentation()
prs.slide_width = Inches(W)
prs.slide_height = Inches(H)
BLANK = prs.slide_layouts[6]


# ---------------- 基础工具 ----------------
def rect(s, x, y, w, h, fill=None, line=None, lw=1.0, shape=MSO_SHAPE.RECTANGLE, radius=None):
    sp = s.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    sp.shadow.inherit = False
    if fill is None:
        sp.fill.background()
    else:
        sp.fill.solid(); sp.fill.fore_color.rgb = fill
    if line is None:
        sp.line.fill.background()
    else:
        sp.line.color.rgb = line; sp.line.width = Pt(lw)
    if radius is not None and shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        try:
            sp.adjustments[0] = radius
        except Exception:
            pass
    sp.text_frame.word_wrap = True
    return sp


def _style_run(r, size, bold, color, font):
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.color.rgb = color
    r.font.name = font
    rPr = r._r.get_or_add_rPr()
    ea = rPr.find(qn('a:ea'))
    if ea is None:
        ea = etree.SubElement(rPr, qn('a:ea'))
    ea.set('typeface', font)


def text(s, x, y, w, h, paras, anchor=MSO_ANCHOR.TOP, align=PP_ALIGN.LEFT,
         margins=(0, 0, 0, 0), font=FONT):
    """paras: list of dict(t=, size=, bold=, color=, before=, after=, align=, spacing=, font=)"""
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.vertical_anchor = anchor
    tf.margin_left, tf.margin_top, tf.margin_right, tf.margin_bottom = [Inches(m) for m in margins]
    first = True
    for p in paras:
        para = tf.paragraphs[0] if first else tf.add_paragraph()
        first = False
        para.alignment = p.get('align', align)
        para.space_before = Pt(p.get('before', 0))
        para.space_after = Pt(p.get('after', 2))
        para.line_spacing = p.get('spacing', 1.18)
        run = para.add_run()
        run.text = p['t']
        _style_run(run, p.get('size', 10.5), p.get('bold', False),
                   p.get('color', INK2), p.get('font', font))
    return tb


def P(t, size=10.5, bold=False, color=INK2, before=0, after=2, spacing=1.18, align=None, font=FONT):
    d = dict(t=t, size=size, bold=bold, color=color, before=before, after=after, spacing=spacing, font=font)
    if align is not None:
        d['align'] = align
    return d


def slide(bg=BG):
    s = prs.slides.add_slide(BLANK)
    rect(s, 0, 0, W, H, fill=bg)
    return s


def header(s, kicker, title, color=BLUE, badge=None):
    rect(s, 0.75, 0.50, 0.085, 0.66, fill=color)
    text(s, 0.98, 0.40, 9.4, 0.26, [P(kicker, 9.5, True, color)])
    units = sum(1.0 if ord(ch) > 127 else 0.55 for ch in title)
    ts = 22 if units <= 33 else (20 if units <= 37 else 18.5)
    text(s, 0.98, 0.66, 11.0 if units <= 37 else 11.5, 0.55, [P(title, ts, True, INK)])
    rect(s, 0.75, 1.33, 11.83, 0.014, fill=LINE)
    if badge:
        pill(s, 10.55, 0.44, 2.03, 0.30, badge, color, WHITE, size=8.5)


def band(s, y, label, note, color, h=0.58):
    rect(s, 0.75, y, 11.83, h, fill=color, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.12)
    text(s, 0.98, y, 11.4, h, [P(label + '  ' + note, 9.6, True, WHITE)],
         anchor=MSO_ANCHOR.MIDDLE)
    return y + h


def pill(s, x, y, w, h, label, fill, tcolor=WHITE, size=8.5, line=None):
    sp = rect(s, x, y, w, h, fill=fill, line=line, lw=1.0, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
    tf = sp.text_frame
    tf.margin_left = tf.margin_right = Inches(0.04)
    tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = label
    _style_run(r, size, True, tcolor, FONT)
    return sp


def card(s, x, y, w, h, title=None, lines=None, accent=BLUE, fill=WHITE,
         title_size=13, body_size=10.2, bar=True, pad=0.20, title_color=INK,
         anchor=MSO_ANCHOR.TOP):
    rect(s, x, y, w, h, fill=fill, line=LINE, lw=1.0, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.05)
    if bar:
        rect(s, x, y + 0.16, 0.055, h - 0.32, fill=accent)
    ty = y + pad - 0.04
    if title:
        text(s, x + pad + (0.05 if bar else 0), ty, w - pad * 2, 0.30,
             [P(title, title_size, True, title_color, after=0)])
        ty += 0.34
    if lines:
        text(s, x + pad + (0.05 if bar else 0), ty, w - pad * 2 - 0.05, h - (ty - y) - 0.14,
             lines, font=FONT, anchor=anchor)


def chip(s, x, y, w, h, label, fill, tcolor=INK, size=8.5, line=None, bold=True):
    sp = rect(s, x, y, w, h, fill=fill, line=line, lw=0.75, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.35)
    tf = sp.text_frame
    tf.margin_left = tf.margin_right = Inches(0.03)
    tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = label
    _style_run(r, size, bold, tcolor, FONT)
    return sp


def arrow(s, x, y, w, h, color=LINE):
    return rect(s, x, y, w, h, fill=color, shape=MSO_SHAPE.RIGHT_ARROW)


def table(s, x, y, w, h, data, widths, head=INK, body_font=9.2, head_font=9.6,
          first_bold=False, align=None, row_fills=None, cell_fills=None):
    rows, cols = len(data), len(data[0])
    shp = s.shapes.add_table(rows, cols, Inches(x), Inches(y), Inches(w), Inches(h))
    tbl = shp.table
    tbl.first_row = False
    tbl.horz_banding = False
    for i, wd in enumerate(widths):
        tbl.columns[i].width = Inches(wd)
    rh = int(Inches(h) / rows)
    for r in range(rows):
        tbl.rows[r].height = rh
    for r in range(rows):
        for c in range(cols):
            cell = tbl.cell(r, c)
            cell.margin_left = cell.margin_right = Inches(0.07)
            cell.margin_top = cell.margin_bottom = Inches(0.03)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            fill = None
            if r == 0:
                fill = head
            elif cell_fills and (r, c) in cell_fills:
                fill = cell_fills[(r, c)]
            elif row_fills and r in row_fills:
                fill = row_fills[r]
            else:
                fill = WHITE if r % 2 == 1 else SLATE_S
            cell.fill.solid(); cell.fill.fore_color.rgb = fill
            tf = cell.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            p.line_spacing = 1.05
            if align:
                p.alignment = align[c]
            r_ = p.add_run(); r_.text = str(data[r][c])
            if r == 0:
                _style_run(r_, head_font, True, WHITE, FONT)
            else:
                _style_run(r_, body_font, first_bold and c == 0, INK, FONT)
    return tbl


def footer(sl, idx, total):
    text(sl, 0.75, 7.06, 6.0, 0.22, [P('声动星河 · e-PECS 项目组 ｜ 指导教师意见修订版 V4.0', 7.8, False, INK3)])
    text(sl, 11.35, 7.06, 1.23, 0.22, [P(f'{idx:02d} / {total:02d}', 8.2, True, INK3, align=PP_ALIGN.RIGHT)])


def notes(s, txt):
    s.notes_slide.notes_text_frame.text = txt


# ================================================================
# P1 封面
# ================================================================
s = slide(RGBColor(0xF4, 0xF8, 0xFC))
rect(s, 0, 0, 0.30, H, fill=BLUE)
text(s, 1.05, 1.02, 8.2, 0.26, [P('孤独症儿童辅助与替代沟通（AAC）· 指导教师意见修订版 V4.0', 10, True, BLUE)])
text(s, 1.05, 1.36, 8.1, 1.9, [P('电子PECS：从「能表达」\n到「愿意开口」', 33, True, INK, spacing=1.12)])
text(s, 1.05, 3.34, 8.0, 0.9,
     [P('汉语语法分级卡片体系 × 「请跟着我说」跟读迁移 × 家长共创制卡生态', 14, True, TEAL, after=8),
      P('以 2025 年国内 PECS 实证结果为切口，补齐“语法—发声—制卡”三个缺口', 11, False, INK2)])
rect(s, 1.05, 4.62, 7.6, 0.012, fill=LINE)
text(s, 1.05, 4.78, 8.0, 0.9,
     [P('声动星河 · e-PECS 项目组   ｜   2026 年 12 月   ｜   汇报文稿 36 页', 10.5, True, INK),
      P('循证依据：Flippin 2010 / Su 2018 / Wu 2020 / Tsai 2023 / Huang 2025 等 11 篇', 8.8, False, INK3, before=4)])

# 右侧卡片堆叠示意
stack = [('我', BLUE, BLUE_S), ('要', TEAL, TEAL_S), ('一杯', AMBER, AMBER_S),
         ('水', RGBColor(0xD9, 0x7A, 0x1F), RGBColor(0xFD, 0xF0, 0xE0)),
         ('了', VIOLET, VIOLET_S)]
base_x, base_y = 9.42, 1.08
for i, (t, c, cs) in enumerate(stack):
    x = base_x + i * 0.10
    y = base_y + i * 0.90
    rect(s, x, y, 2.55, 1.42, fill=WHITE, line=c, lw=2.0, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
    rect(s, x + 0.16, y + 0.14, 1.10, 0.42, fill=cs)
    text(s, x + 0.16, y + 0.14, 1.10, 0.42, [P('图像层', 7.5, False, c, align=PP_ALIGN.CENTER)],
         anchor=MSO_ANCHOR.MIDDLE)
    text(s, x + 1.38, y + 0.12, 1.05, 0.55, [P(t, 20, True, INK)])
    text(s, x + 1.38, y + 0.66, 1.05, 0.26, [P('语法卡', 7.8, False, INK3)])
    text(s, x + 0.16, y + 0.94, 2.2, 0.34, [P('拼音 · 色边 · 槽位', 7.8, False, INK3)])

text(s, 9.42, 6.20, 3.2, 0.26, [P('视觉语法：谁 + 情态 + 数量 + 量词 + 对象', 8.6, True, INK2)])
text(s, 9.42, 6.48, 3.4, 0.26, [P('每张卡都有词性颜色，句条槽位与卡色一一对应', 8.2, False, INK3)])
notes(s, '开场只讲三件事：第一，老师提的汉语语法卡片问题，我们承认不完善，并给出 V1–V5 的分级体系和 11 篇证据；'
         '第二，2025 年国内实验“交流提升、说话意愿下降”不是否定电子 PECS，而是缺迁移设计，所以加“请跟着我说”；'
         '第三，制卡下沉家长会带来质量参差，我们用模板 + AIGC 风格锁 + 有奖采购解决。')

# ================================================================
# P2 目录
# ================================================================
s = slide()
header(s, 'CONTENTS', '汇报目录：七个部分，重点在 04 / 06 / 07 三章的修订', BLUE,
       badge='本次修订 11 页')
items = [
    ('01', '研究背景与循证依据', '现状、两份核心文献、汉语语境证据矩阵、三处设计缺口', 'P04–09', BLUE, BLUE_S),
    ('02', '用户与场景洞察', '三方协同生态、典型画像、传统 vs 电子旅程', 'P10–12', AMBER, AMBER_S),
    ('03', '竞品与差异化', '四类产品全景、八大痛点、全维度对比矩阵', 'P13–15', ROSE, ROSE_S),
    ('04', '产品框架与汉语语法卡片', '四层架构、IA、交互闭环、V1–V5 卡片体系、视觉语法规范', 'P16–21', VIOLET, VIOLET_S),
    ('05', '关键技术实现', '双栈技术、情境推荐、TTS 与数据、拍照制卡、评估闭环', 'P22–26', TEAL, TEAL_S),
    ('06', '实验缺口与跟读迁移', '2025 实证缺口诊断、“请跟着我说”流程、跟读数据模型与指标', 'P27–29', ROSE, ROSE_S),
    ('07', '共创生态与落地路线', '模板 + AIGC 流水线、家长投稿采购、迭代路线、分工与风险', 'P30–34', VIOLET, VIOLET_S),
]
for i, (num, t, d, pg, c, cs) in enumerate(items):
    col = i % 2
    row = i // 2
    x = 0.75 + col * 5.99
    y = 1.55 + row * 1.24
    w = 5.72
    rect(s, x, y, w, 1.10, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.06)
    rect(s, x, y, 0.07, 1.10, fill=c)
    text(s, x + 0.20, y + 0.14, 0.62, 0.55, [P(num, 21, True, c)])
    text(s, x + 0.88, y + 0.13, w - 1.7, 0.30, [P(t, 12.6, True, INK)])
    text(s, x + 0.88, y + 0.47, w - 1.65, 0.55, [P(d, 8.8, False, INK2, spacing=1.1)])
    text(s, x + w - 0.98, y + 0.15, 0.82, 0.24, [P(pg, 8.0, True, c, align=PP_ALIGN.RIGHT)])
# 第 8 格：修订重点提示
rect(s, 6.74, 1.55 + 3 * 1.24, 5.72, 1.10, fill=BLUE_S, line=None, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.06)
text(s, 6.94, 1.55 + 3 * 1.24 + 0.16, 5.3, 0.8,
     [P('本次修订三处：① 汉语语法卡片体系  P20–21', 9.4, True, BLUE, after=3),
      P('② 跟读迁移模块 P27–29   ③ 模板/AIGC/共创 P30–31', 9.4, True, BLUE)])
notes(s, '目录按老师三条意见重新组织：04 章补语法卡体系，06 章补实验缺口与跟读，07 章补模板与共创。')

# ================================================================
# P3 教师意见落实总览
# ================================================================
s = slide()
header(s, '指导老师意见 → 本次修订的逐条落实', '三条意见，三条改造主线：先承认缺口，再给体系，最后给验收指标', ROSE,
       badge='教师意见落实')
cols = [
    ('意见 ①', '汉语语法下 PECS 的版本卡片设计是否完善？有无相关论文？',
     '现状：卡片 ≈ 名词卡 + “我想要”句首卡，本质是英语 “I want + N” 的直译；\n'
     '未覆盖量词、体标记（了/着/过）、介词与双宾、把字句、否定/疑问；\n'
     '也没有把汉语语境的证据摆出来。',
     '新增《汉语语境证据矩阵》11 篇 + 《语法卡版本体系 V1–V5》\n'
     '结论先行：词汇层 70%、语法层 20%、语用层 10% —— 不完善，已按层补齐',
     'P08–09 · P20–21', ROSE, ROSE_S),
    ('意见 ②', '交流能力指标提升，但说话的意愿下降，怎么办？',
     '现状：系统只做了“替代通道”，孩子点卡就能得到东西，说话变得更“没必要”；\n'
     'PECS 协议本身不含仿说（echoic）环节，发声没有被单独强化。',
     '新增「请跟着我说」跟读模块：\n'
     '分级示范 → 3 秒录音 → 声/韵/调三维评分 → 即时社会性强化 → 数据留痕',
     'P27–29', TEAL, TEAL_S),
    ('意见 ③', '卡片制作交给家长，能力参差不齐，怎么保质量？',
     '现状：家长拍照即做卡，画风、构图、拼音、词性标注全靠自觉；\n'
     '高质量家长作品没有出口，劣质卡片反而污染卡库。',
     '三件套：开发者模板规范（4 套画风）+ AIGC 风格锁流水线\n'
     '＋ 投稿—审核—有奖采购机制（100 分制，≥80 分过审）',
     'P30–31', VIOLET, VIOLET_S),
]
for i, (tag, q, now, fix, pg, c, cs) in enumerate(cols):
    x = 0.75 + i * 3.97
    y = 1.52
    w = 3.75
    h = 4.62
    rect(s, x, y, w, h, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.05)
    rect(s, x, y, w, 0.52, fill=c, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
    rect(s, x, y + 0.26, w, 0.26, fill=c)
    text(s, x + 0.18, y + 0.10, w - 0.36, 0.32, [P(tag + '  ' + ('语法与文献' if i == 0 else ('说话意愿' if i == 1 else '制卡质量')), 11, True, WHITE)])
    text(s, x + 0.20, y + 0.64, w - 0.40, 0.74, [P(q, 10.0, True, INK, spacing=1.12)])
    text(s, x + 0.20, y + 1.42, w - 0.40, 1.22, [P('现存问题', 8.4, True, INK3, after=3),
                                                   P(now, 8.8, False, INK2, spacing=1.12)])
    rect(s, x + 0.20, y + 2.66, w - 0.40, 0.010, fill=LINE)
    text(s, x + 0.20, y + 2.74, w - 0.40, 1.36, [P('本次修订', 8.4, True, c, after=3),
                                                   P(fix, 8.8, False, INK, spacing=1.12)])
    chip(s, x + 0.20, y + h - 0.44, 1.55, 0.28, pg, cs, c, size=8.0)

rect(s, 0.75, 6.36, 11.83, 0.52, fill=INK, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
text(s, 0.98, 6.36, 11.4, 0.52,
     [P('改造主线：把“替代式沟通工具”升级为「表达 — 发声 — 共创」三闭环；新增能力全部带文献锚点与可量化验收指标', 10.2, True, WHITE)],
     anchor=MSO_ANCHOR.MIDDLE)
notes(s, '这一页先给评委一个总账：老师三条意见，我们分别改在哪几页、改成了什么、拿什么指标验收。'
         '特别强调第一条——我们不说“已经很完善”，而是承认词汇层可以、语法层和语用层不行。')

# ================================================================
# P4 背景
# ================================================================
s = slide()
header(s, '01 研究背景 / 现状', '三百万孤独症儿童里，约四分之一到一半“说不出话”', BLUE)
cards = [
    ('沟通障碍的临床现状',
     ['• 我国 ASD 儿童已超 300 万，3—8 岁群体中约 25%~50% 无口语或仅零星仿说。',
      '• 共同注意（Joint Attention）受损，难以用眼神、手势发起沟通。',
      '• 自发发起（Spontaneous Initiation）显著不足，多为“被问才答”。'],
     ROSE),
    ('沟通受挫 → 挑战性行为',
     ['• 需求无法表达，情绪崩溃、尖叫、自伤、攻击频繁出现。',
      '• 及时引入 AAC 可显著降低挑战性行为（Tamanaha 2023：ABC 总分 86.5→61.0）。',
      '• 视觉通道是优势：静态图示的识别与记忆优于听觉。'],
     AMBER),
    ('AAC / PECS 的循证价值',
     ['• AAC 是国际公认的核心干预策略；PECS 以“主动交换”为起点，基于 ABA。',
      '• 中国大陆 37 项 RCT 的 meta 分析：整体效应 SMD=0.95，交流 SMD=0.94。',
      '• 但语言发展维度不显著（SMD=0.44）——这正是本项目的切口。'],
     TEAL),
]
for i, (t, lines, c) in enumerate(cards):
    card(s, 0.75 + i * 4.02, 1.50, 3.78, 2.52, t, [P(x, 9.2, False, INK2, after=4) for x in lines], accent=c, title_size=12.6, body_size=9.2)

chain = [('需求无词表达', RGBColor(0x5B, 0x6B, 0x7E)), ('情绪 / 挑战行为', RGBColor(0x8A, 0x6A, 0x4A)),
         ('AAC 替代通道', BLUE), ('交流指标 ↑', TEAL), ('口语迁移缺口', ROSE)]
for i, (t, c) in enumerate(chain):
    x = 0.90 + i * 2.27
    rect(s, x, 4.28, 2.02, 0.62, fill=WHITE, line=c, lw=1.4, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.20)
    text(s, x + 0.04, 4.28, 1.94, 0.62, [P(t, 8.8, True, c, align=PP_ALIGN.CENTER)], anchor=MSO_ANCHOR.MIDDLE)
    if i < len(chain) - 1:
        arrow(s, x + 2.04, 4.50, 0.18, 0.18, LINE)

band(s, 5.30, '一句话立题', '不是“再做一个卡片 App”，而是回答「汉语环境下，卡片怎么组织、孩子怎么才肯开口」', BLUE, h=0.66)
text(s, 0.85, 6.32, 3.7, 0.26, [P('中国 ASD 儿童 300 万+', 9.2, True, INK)])
text(s, 4.75, 6.32, 3.7, 0.26, [P('3—8 岁无口语 / 低口语 25%–50%', 9.2, True, INK)])
text(s, 8.75, 6.32, 4.0, 0.26, [P('中国大陆 37 项 RCT：交流 SMD 0.94', 9.2, True, TEAL)])
notes(s, '背景只讲 40 秒。落点是最后一句：项目的真问题是汉语语法组织 + 开口动机，而不是再做一个点读 App。')

# ================================================================
# P5 文献一
# ================================================================
s = slide()
header(s, '01 研究背景 / 核心文献', '文献一：Tamanaha 2023 —— 24 次 PECS 疗程的六阶段达成率', BLUE)
card(s, 0.75, 1.52, 5.80, 3.50, '研究设计与评估工具链',
     [P('【设计】纵向临床研究，24 次个体化疗程，家庭依从率 96%。', 10.4, False, INK2, after=9),
      P('【基线】WISC-III 智力 + Vineland 适应行为量表（确认沟通缺损）。', 10.4, False, INK2, after=9),
      P('【过程】PECS Phase I–VI 阶段进度监测 + 家长执行技能记录。', 10.4, False, INK2, after=9),
      P('【前后测】ABC 孤独症行为量表（5 维度）+ 表达/听觉词汇测验（VOC EXP/AUD）。', 10.4, False, INK2, after=9),
      P('【结论】PECS 对沟通行为有效，但高阶阶段（V/VI）衰减明显。', 9.8, True, BLUE, before=4)],
     accent=BLUE)
card(s, 6.78, 1.52, 5.80, 3.50, '对本项目的三条设计约束',
     [P('① 句子条是分水岭：Phase IV 达成率 82%，必须保留并做厚，不能退化成“点读机”。', 9.8, False, INK2, after=7),
      P('② 高阶阶段缺支持：Phase V 64%、Phase VI 仅 19%，说明“应答与评论”需要情境与脚本支撑。', 9.8, False, INK2, after=7),
      P('③ 家长是主力：96% 的家庭依从率，意味着制卡与训练必须真正下沉到家庭场景（也带来质量风险，见 P30–31）。', 9.8, False, INK2)],
     accent=TEAL)
# 阶段达成率条
phases = [('I', 100), ('II', 100), ('III', 100), ('IV', 82), ('V', 64), ('VI', 19)]
text(s, 0.75, 5.30, 2.0, 0.22, [P('六阶段达成率', 8.4, True, INK3)])
for i, (ph, v) in enumerate(phases):
    x = 3.35 + i * 1.60
    text(s, x, 5.28, 0.60, 0.22, [P('Phase ' + ph, 7.8, True, INK2)])
    rect(s, x, 5.56, 1.00, 0.20, fill=SLATE_S, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.4)
    rect(s, x, 5.56, max(1.00 * v / 100, 0.10), 0.20, fill=TEAL if v >= 80 else (AMBER if v >= 50 else ROSE), shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.4)
    text(s, x, 5.82, 1.00, 0.24, [P(f'{v}%', 8.4, True, TEAL if v >= 80 else (AMBER if v >= 50 else ROSE))])
text(s, 0.75, 6.24, 11.8, 0.55,
     [P('读图：前三阶段全部 100%，Phase IV 是句子条分水岭（82%），Phase V/VI 断崖式衰减（64% / 19%）——高阶能力需要“脚本卡 + 跟读”补位。', 9.4, True, INK2, spacing=1.15)])
notes(s, '文献一重点不是夸 PECS 有效，而是指出高阶阶段衰减：Phase VI 只有 19%。这为后面“脚本卡 + 跟读”埋伏笔。')

# ================================================================
# P6 ABC 数据表
# ================================================================
s = slide()
header(s, '01 研究背景 / 实证数据', '文献一前后测：ABC 行为量表与词汇测验（Tamanaha 2023）', BLUE)
data = [
    ['评估量表与维度', '干预前中位数', '干预后中位数', 'Wilcoxon 检验', '临床结论'],
    ['ABC · 感觉维度（SE）', '14.5', '10.0', 'p = 0.003*', '感觉异常反应显著下降'],
    ['ABC · 交往关系（RE）', '22.0', '18.5', 'p < 0.001*', '社交互动与共同注意显著改善'],
    ['ABC · 躯体与物体使用（CO）', '20.0', '17.0', 'p = 0.051', '刻板行为呈下降趋势'],
    ['ABC · 语言沟通（LGG）', '13.5', '9.5', 'p = 0.155', '非适应性语言障碍减轻（未达显著）'],
    ['ABC · 个人与社交自理（PS）', '18.5', '10.0', 'p < 0.001*', '自理与情绪配合度极显著提升'],
    ['ABC · 孤独症行为总分', '86.5', '61.0', 'p < 0.001*', '整体非适应性行为大幅下降'],
    ['表达性词汇（VOC EXP）/ 听觉词汇（VOC AUD）', '基线', '显著提升', 'p=0.018* / p=0.005*', '表达与听觉理解词汇同步增长'],
]
table(s, 0.75, 1.55, 11.83, 4.30, data, [3.55, 1.55, 1.55, 2.05, 3.13],
      body_font=9.6, head_font=9.8, first_bold=True,
      cell_fills={(6, 1): BLUE_S, (6, 2): BLUE_S, (6, 3): BLUE_S, (6, 4): BLUE_S})
text(s, 0.75, 6.00, 11.83, 0.72,
     [P('读表要点：ABC 总分与“交往/自理”维度显著改善，但“语言沟通”维度 p=0.155 —— 行为层面的改善，并不自动等于口语层面的改善。', 10.2, True, ROSE)])
notes(s, '这张表的关键不是 p 值好看，而是最后一行：行为改善显著，语言沟通维度不显著。这就是老师说的“交流提升、说话意愿下降”的文献同构证据。')

# ================================================================
# P7 文献二
# ================================================================
s = slide()
header(s, '01 研究背景 / 核心文献', '文献二：Fahliza 2024 —— 12 项研究、158 名无口语儿童的综述', BLUE)
card(s, 0.75, 1.52, 5.80, 3.55, '纳入规模与质量评价',
     [P('【设计】系统性文献综述（SLR），纳入 12 项同行评议研究，共 158 名 3—12 岁无口语/低口语 ASD 儿童。', 10.4, False, INK2, after=10),
      P('【质量】按 CASP 10 项清单逐篇评价，剔除高风险偏倚研究。', 10.4, False, INK2, after=10),
      P('【量表】WPPSI / SON-R 2½-7 / Vineland；过程指标用 ABC 行为记录。', 10.4, False, INK2, after=10),
      P('【核心指标】言语请求（Vocal Mands）频次、攻击行为频次、词汇量。', 9.8, False, INK2)],
     accent=BLUE)
card(s, 6.78, 1.52, 5.80, 3.55, '三条结论 → 三条产品要求',
     [P('① PECS 能提升功能性请求、增加发音尝试、显著降低问题行为。', 10.4, False, INK2, after=10),
      P('② 电子 AAC（SGD）的优势是“恒定清晰的语音输出”，可提供图—音双模态刺激；但必须支持按发育水平从实物照片过渡到抽象线描。', 10.4, False, INK2, after=10),
      P('③ 家长与特教的主动介入、可设置性，是电子方案能否落地的决定因素。', 9.8, False, INK2)],
     accent=TEAL)
rect(s, 0.75, 5.32, 11.83, 0.86, fill=VIOLET_S, line=None, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
text(s, 1.00, 5.32, 11.35, 0.86,
     [P('两份文献都指向同一个空档：它们证明“交流行为可以被建立”，但没有回答“汉语的句子怎么教、开口的动机怎么维持”。', 11.2, True, VIOLET)],
     anchor=MSO_ANCHOR.MIDDLE)
text(s, 0.75, 6.38, 11.8, 0.55,
     [P('进一步：Fahliza 2024 明确指出电子 AAC 应按发育水平“从实物照片过渡到抽象线描”，并要求家长/特教可设置——这直接引出 P21 的图像规范与 P30 的模板族。', 8.6, False, INK3, spacing=1.15)])

# ================================================================
# P8 汉语语境证据矩阵
# ================================================================
s = slide()
header(s, '01 研究背景 / 证据矩阵', '汉语语境下，卡片设计到底有没有论文可依？（11 篇证据）', ROSE,
       badge='教师意见 ①')
data = [
    ['文献（年份 / 期刊）', '设计与样本', '关键结论 / 数字', '对本项目的直接启示'],
    ['Huang 等（2025, Res Dev Disabil）', '中国大陆 PECS 系统综述：37 项 RCT，n=2343',
     '交流 SMD=0.94**；语言发展 SMD=0.44（95%CI −0.53~1.41，不显著）', '交流↑ ≠ 开口↑，必须单列口语迁移指标'],
    ['Flippin 等（2010, AJSLP）', '8 项单一被试 + 3 项组研究 meta',
     '沟通小~中等增益；言语增益“小到负”；Phase IV 或影响言语', '跟读必须挂在 Phase IV 之后'],
    ['Brignell 等（2018, Cochrane）', '2 项 RCT，154 名极低口语儿童',
     '口头发起短期↑，10 个月未维持；无口语频率/表达词汇证据', '需要家庭端维持机制与长期追踪'],
    ['An 等（2017, Mol Autism）', '中国大陆 Yuudee，10 名儿童',
     '首个大陆汉语 SG-AAC：400+ 图、39 类、PECS 五阶段', '汉语电子 AAC 可行，但功能停在“请求”'],
    ['Tsai（2023, AAC）', '112 份汉语语料，100 核心词',
     '核心词覆盖 66.7%；功能词仅占 11%', '词表必须补“功能词层”'],
    ['Su 等（2018, JADD）', '160 名普通话 ASD 儿童',
     '词汇/语法相对优势，语用（去情境化使用）显著落后', '卡片要从“词”走到“情境脚本”'],
    ['Wu 等（2020, Clin Linguist Phon）', '16 + 26 名普通话 ASD 儿童',
     '声母、韵母、三声准确率显著低于同龄组', '卡片标调；跟读按声/韵/调三维评分'],
]
table(s, 0.75, 1.50, 11.83, 4.62, data, [2.35, 2.52, 4.20, 2.76],
      body_font=8.7, head_font=9.4, first_bold=True)
text(s, 0.75, 6.20, 11.83, 0.76,
     [P('注：Huang 等为 2025-12 在线发表（Res Dev Disabil, 2026;168:105190）。佐证 4 篇：Ganz 2012（PECS 目标行为效应量）、Pak 2023（SGD 与图片交换等效）、Tarbox 2009（链式仿说）、Neimy 2020（即时社会强化促发声）；合计 11 篇。语法依据：Li & Thompson 1981。', 7.4, False, INK3, spacing=1.12)])
notes(s, '这页是回答老师“有没有论文”的核心。四句话：一，中国大陆已有 37 项 RCT 的 meta，证明交流有效、语言发展不显著；'
         '二，国际 meta 早就说言语增益“小到负”；三，汉语有核心词表研究，但功能词只占 11%；'
         '四，汉语 ASD 儿童语法相对保留、语用落后、声调准确率低。结论：没有“汉语语法分级卡片”的专门 RCT，这就是我们要补的空白。')

# ================================================================
# P9 三处设计缺口
# ================================================================
s = slide()
header(s, '01 研究背景 / 缺口诊断', '所以，“中文语法下的卡片设计是否完善？”——不完善，缺三层', ROSE,
       badge='教师意见 ①')
gaps = [
    ('缺口 ①  语法层缺卡', '现有卡库 = 名词/动词/人物/感受卡 + 4 张句首卡（我想要 / 我不要 / 我感觉 / 我看见），本质仍是英语 “I want + N” 的直译。',
     '缺：量词（个/杯/块）、体标记（了/着/过）、介词与双宾（给我苹果）、把字句、否定（不要）、疑问（这是什么）。', ROSE, ROSE_S),
    ('缺口 ②  句法槽位不可见', '儿童只能线性堆卡，句长停在 2—3 张；看不到“谁—想—做—多少—什么”的结构骨架。',
     '改法：颜色槽位 + 句式模板卡，让“句子结构”变成可看的物理位置（见 P20–21）。', AMBER, AMBER_S),
    ('缺口 ③  语用与叙事缺位', '卡库没有问候、求助、拒绝、评论、叙事脚本，而汉语 ASD 儿童的短板恰在语用（Su 2018）与宏观叙事（He 2025）。',
     '改法：V5 情境脚本卡 + 轮次对话模板，把“会说词”推进到“会对话”。', VIOLET, VIOLET_S),
]
for i, (t, now, fix, c, cs) in enumerate(gaps):
    y = 1.52 + i * 1.62
    rect(s, 0.75, y, 7.45, 1.48, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.06)
    rect(s, 0.75, y, 0.07, 1.48, fill=c)
    text(s, 0.98, y + 0.12, 6.9, 0.28, [P(t, 11.6, True, c)])
    text(s, 0.98, y + 0.44, 7.0, 0.44, [P(now, 9.2, False, INK2, spacing=1.1)])
    text(s, 0.98, y + 0.94, 7.0, 0.46, [P(fix, 9.2, False, c, spacing=1.1)])

# 右侧完善度
rect(s, 8.42, 1.52, 4.16, 4.62, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.05)
text(s, 8.62, 1.68, 3.8, 0.30, [P('三层卡片体系的当前完善度', 11.2, True, INK)])
bars = [('词汇层', 0.70, TEAL, '50+ 核心名词/动词已覆盖'), ('语法层', 0.20, AMBER, '仅句首卡 + 少量动词'), ('语用层', 0.10, ROSE, '仅“我感觉/我看见”')]
for i, (name, v, c, desc) in enumerate(bars):
    y = 2.12 + i * 1.16
    text(s, 8.62, y, 1.5, 0.24, [P(name, 9.4, True, INK)])
    text(s, 12.18, y, 0.55, 0.24, [P(f'{int(v*100)}%', 10.4, True, c, align=PP_ALIGN.RIGHT)])
    rect(s, 8.62, y + 0.30, 3.66, 0.20, fill=SLATE_S, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
    rect(s, 8.62, y + 0.30, max(3.66 * v, 0.20), 0.20, fill=c, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
    text(s, 8.62, y + 0.58, 3.7, 0.22, [P(desc, 8.2, False, INK3)])
text(s, 8.62, 5.62, 3.8, 0.44, [P('结论：词汇层可交付，语法层/语用层必须靠 V2 补齐。', 9.0, True, INK)])
notes(s, '这页直接回答老师的问题：不完善。我们用手上的卡库自评，词汇层约 70%，语法层 20%，语用层 10%。'
         '同时给出三个缺口的文献依据，这样“不完善”不是自我批评，而是可验证的诊断。')

# ================================================================
# P10 三方生态
# ================================================================
s = slide()
header(s, '02 用户与场景 / 三方生态', '“患儿—照料者—特教”三方协同，需求并不一致', AMBER)
trio = [
    ('儿童端：直接使用者', ['• 3—8 岁，发育年龄显著落后，精细动作弱。', '• 视觉敏感、注意力分散、听觉易过载。',
                        '• 要：大卡、零干扰、点一下就出声。', '• 不要：翻页、弹窗、等待。',
                        '• 误触可撤销，不惩罚、不弹报错。'], BLUE),
    ('家长端：家庭康复主力', ['• 全职妈妈居多，时间碎片化、技术门槛敏感。', '• 需要 3 秒制卡，随手拍、随手用。',
                        '• 需要看得懂的数据：今天说了几次、说了什么。', '• 需要“我做的卡能被人认可”的出口。',
                        '• 数据要用人话：“今天主动说了 18 次”。'], AMBER),
    ('特教端：专业干预主导', ['• 依 ABA / PECS 六阶段开展个训，重视数据结构。', '• 要标准句子条、阶段进度、可导出的 IEP 记录。',
                        '• 要能批量分发卡包给家长。', '• 明确系统是辅助，不替代临床评估。',
                        '• 要的不是原始日志，而是可复用的 IEP 语句。'], TEAL),
]
for i, (t, lines, c) in enumerate(trio):
    card(s, 0.75 + i * 4.02, 1.52, 3.78, 3.92, t, [P(x, 10.8, False, INK2, after=12) for x in lines], accent=c, title_size=13)
band(s, 5.62, '新的角色需求', '家长不只是“使用者”，还是“卡片生产者”——这决定了 P30–31 的模板与共创机制。', AMBER, h=0.64)

# ================================================================
# P11 典型画像
# ================================================================
s = slide()
header(s, '02 用户与场景 / 典型画像', '一个孩子、一位母亲：从“猜错就崩溃”到“点卡能说”', AMBER)
card(s, 0.75, 1.52, 5.80, 3.92, '晨晨（5 岁 · 中度 ASD · 无功能性口语）',
     [P('【背景】精细抓握弱，会撕烂纸卡；听觉敏感，怕突兀音效。', 10.4, False, INK2, after=10),
      P('【痛点】想吃草莓却无词，拉妈妈去冰箱指；妈妈拿了牛奶，立刻倒地哭闹撞头。', 10.4, False, INK2, after=10),
      P('【现在的路径】主屏第一格就是【草莓】→ 点卡入句条 → TTS 朗读 → 妈妈给草莓。', 10.4, False, INK2, after=10),
      P('【下一步的缺口】他能“点”出草莓，但不会说“草莓”。→ 跟读模块（P27–29）', 9.8, True, ROSE)],
     accent=BLUE)
card(s, 6.78, 1.52, 5.80, 3.92, '林女士（34 岁 · 全职母亲 · 主要制卡人）',
     [P('【背景】每天兼顾康复、饮食、情绪管理，时间被切得很碎。', 10.4, False, INK2, after=10),
      P('【痛点】新买的水果想当天做卡，过去要等周末排版、打印、过塑，3—5 天。', 10.4, False, INK2, after=10),
      P('【现在】拍照 → 输入“菠萝蜜” → 自动注音 → 3 秒入卡库。', 10.4, False, INK2, after=10),
      P('【新的缺口】她做的卡好不好？画风能不能统一？能不能被采用？→ 模板 + 共创（P30–31）', 9.8, True, VIOLET)],
     accent=AMBER)
band(s, 5.62, '画像的共同点', '他们要的不是更多功能，而是更短的路径：制卡更短、找词更短、记录更短。', INK, h=0.64)

# ================================================================
# P12 旅程图
# ================================================================
s = slide()
header(s, '02 用户与场景 / 旅程对比', '五个环节的对照：纸质手册 vs 电子 PECS', AMBER)
jour = [
    ('1 意图产生', '拉扯大人、猜错即尖叫', '情境卡秒级呈现，焦虑显著下降'),
    ('2 卡片检索', '翻数百张卡，常找不到', '时段 + 情境推荐，1 秒内到位'),
    ('3 组句表达', '单张纸卡，无声音', '句子条 + TTS，多模态输入'),
    ('4 获得强化', '给食物，纸笔补记（常漏）', '给食物，后台静默留痕'),
    ('5 新词扩充', '打印过塑，3—5 天', '拍照即用，45 秒上线'),
]
for i, (stage, old, new) in enumerate(jour):
    y = 1.52 + i * 0.98
    rect(s, 0.75, y, 11.83, 0.88, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
    rect(s, 0.75, y, 0.06, 0.88, fill=BLUE)
    text(s, 0.95, y + 0.10, 1.45, 0.66, [P(stage, 10.4, True, BLUE)], anchor=MSO_ANCHOR.MIDDLE)
    text(s, 2.45, y + 0.10, 3.55, 0.66, [P('纸质：' + old, 9.4, False, ROSE, spacing=1.1)], anchor=MSO_ANCHOR.MIDDLE)
    text(s, 6.20, y + 0.10, 0.40, 0.30, [P('→', 12, True, INK3)])
    text(s, 6.72, y + 0.10, 5.55, 0.66, [P('电子：' + new, 9.4, False, TEAL, spacing=1.1)], anchor=MSO_ANCHOR.MIDDLE)
text(s, 0.75, 6.52, 11.8, 0.30, [P('注：沟通潜伏期 52.4s → 14.2s、卡片丢失 6.3 次/4 周 → 0，数据来自本项目 8 组家庭 4 周可用性测试。', 8.2, False, INK3)])

# ================================================================
# P13 竞品全景
# ================================================================
s = slide()
header(s, '03 竞品与差异化 / 全景', '四类产品，没有一类为“汉语语法 + 开口动机”设计', ROSE)
comp = [
    ('传统纸质魔术贴册', ['代表：Pyramid 官方手册', '优势：触觉强、无屏幕、国际金标准',
                     '劣势：厚重、丢卡、补做慢、无声音、无数据', '定位：机构一对一标准化训练'], BLUE, BLUE_S),
    ('Proloquo2Go（欧美）', ['代表：AssistiveWare（iOS）', '优势：词库大、语法变格成熟',
                        '劣势：$249+、为英语屈折语法设计、汉化生硬、无拼音', '定位：欧美言语治疗师的首选'], ROSE, ROSE_S),
    ('Cboard（国际开源）', ['代表：UNICEF 支持的开源 AAC', '优势：跨平台、免费',
                       '劣势：无标准 PECS 句条、无情境推荐、弱网卡顿', '定位：公益 / 研究者原型'], AMBER, AMBER_S),
    ('国内商业点读 App', ['代表：极飞心智 / 展心等', '优势：微信生态、中文界面',
                     '劣势：多为九宫格点读、订阅费高、照片上云有隐私风险', '定位：C 端订阅变现'], VIOLET, VIOLET_S),
]
for i, (t, lines, c, cs) in enumerate(comp):
    card(s, 0.75 + i * 2.99, 1.52, 2.80, 3.92, t, [P(x, 10.4, False, INK2, after=12) for x in lines], accent=c, title_size=11.6)
band(s, 5.62, '共同空白', '卡片只有“词汇”没有“句法”；只有“替代”没有“迁移”；只有“官方出品”没有“家长共创”。', ROSE, h=0.64)

# ================================================================
# P14 八大痛点
# ================================================================
s = slide()
header(s, '03 竞品与差异化 / 痛点', '八个真实痛点与对应改法（含本次新增的两条）', ROSE)
pains = [
    ('① 复杂矩阵导致感官超载', '改：极简大卡、去装饰、按情境精简'),
    ('② 缺标准 PECS 句子条', '改：严格复现 Phase IV 句条与高亮流转'),
    ('③ 找词路径过深', '改：情境 + 时段 + 频次衰减置顶'),
    ('④ 缺中文拼音双通道', '改：卡面标调拼音 + 规范大字'),
    ('⑤ 机械电音刺激听觉', '改：家长可控 TTS，默认 0.85x'),
    ('⑥ 拍照制卡流程繁复', '改：3 秒即拍即裁即用'),
    ('⑦ 隐私与强制上云', '改：Local-First，离线沙箱'),
    ('⑧ 价格高、门槛高', '改：开源普惠 + 机构增值'),
]
for i, (t, fix) in enumerate(pains):
    row, col = i // 2, i % 2
    x = 0.75 + col * 5.99
    y = 1.48 + row * 1.07
    rect(s, x, y, 5.72, 0.94, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
    text(s, x + 0.20, y + 0.09, 5.3, 0.26, [P(t, 10.0, True, INK)])
    text(s, x + 0.20, y + 0.43, 5.3, 0.44, [P(fix, 9.2, False, ROSE)])
# 新增两条覆盖式说明
rect(s, 0.75, 5.86, 11.83, 0.66, fill=ROSE_S, line=None, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
text(s, 0.98, 5.86, 11.4, 0.66,
     [P('本次新增痛点 ⑨「汉语语法层缺失」与 ⑩「缺少从 AAC 到口语的迁移」，分别见 P20–21 与 P27–29。', 9.8, True, ROSE)],
     anchor=MSO_ANCHOR.MIDDLE)

# ================================================================
# P15 对比矩阵
# ================================================================
s = slide()
header(s, '03 竞品与差异化 / 对比矩阵', '全维度对比：新增“汉语语法层”“跟读迁移”“家长共创”三行', ROSE)
data = [
    ['对比维度', '传统纸质册', 'Proloquo2Go', '国内商业 App', '本项目 e-PECS'],
    ['设备与便携', '厚重、易丢卡', '仅 iPad、昂贵', '手机便携', '手机 / 平板 / 小程序 / 桌面端'],
    ['句子条严谨性', '有物理句条', '仅顶部展示框', '多为单卡发音', '严格 Phase IV 句条 + 槽位'],
    ['汉语语法层', '靠人工配卡', '英语屈折语法', '无', 'V1–V5 分级 + 量词/虚词卡'],
    ['情境感知', '手工翻页', '静态文件夹', '静态九宫格', '情境 + 时段 + 频次衰减'],
    ['语音与发音', '无声音', '系统通用语音', '在线 API 常卡顿', '离线 TTS + 家长录音'],
    ['跟读迁移', '无', '无', '无', '“请跟着我说”+ 三维评分'],
    ['家长共创', '手工自制、无标准', '无', '无', '模板 + AIGC + 有奖采购'],
    ['隐私与价格', '物理私密 / 耗材贵', '买断 $249+', '订阅制、强上云', '本地优先 / 开源普惠'],
]
table(s, 0.75, 1.50, 11.83, 5.02, data, [2.05, 2.30, 2.30, 2.38, 2.80],
      body_font=8.9, head_font=9.4, first_bold=True,
      cell_fills={(r, 4): BLUE_S for r in range(1, 9)})
text(s, 0.75, 6.62, 8.4, 0.24, [P('★ 蓝色列为本项目差异点；三行新增维度对应老师三条意见。', 8.2, False, INK3)])

# ================================================================
# P16 四层架构
# ================================================================
s = slide()
header(s, '04 产品框架 / 总体架构', '四层架构：交互 → 引擎 → 数据 → 运行生态', VIOLET)
layers = [
    ('1  交互呈现层', '儿童模式（极简）：大触控靶心、句条吸附、情境推荐栏、逐卡高亮；家长/特教模式（安全）：算术防误触、制卡工坊、数据看板。', BLUE),
    ('2  业务引擎层', '句条构建机（语法约束、起始卡常驻）、情境推荐引擎、语音服务（TTS + 跟读评分）、图像处理（裁剪压缩 + 模板套版）。', TEAL),
    ('3  数据层', 'Local-First 沙箱（IndexedDB + LocalStorage）；核心词库 234 张；卡包 JSON（manifest + PNG + 音频 + 语法元数据）。', AMBER),
    ('4  运行生态层', 'PWA / 微信小程序 / Windows 桌面启动器 / Android 打包；离线可用，零强制云依赖。', VIOLET),
]
for i, (t, d, c) in enumerate(layers):
    y = 1.50 + i * 1.28
    rect(s, 0.75, y, 11.83, 1.14, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.06)
    rect(s, 0.75, y, 2.05, 1.14, fill=c, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.06)
    text(s, 0.90, y, 1.85, 1.14, [P(t, 10.8, True, WHITE)], anchor=MSO_ANCHOR.MIDDLE)
    text(s, 3.00, y + 0.12, 9.35, 0.92, [P(d, 9.6, False, INK2, spacing=1.15)], anchor=MSO_ANCHOR.MIDDLE)
text(s, 0.75, 6.70, 11.8, 0.28, [P('新增：第 2 层加入“跟读评分服务”，第 3 层加入“语法元数据”，第 4 层加入“模板/AIGC 素材通道”。', 8.6, True, VIOLET)])

# ================================================================
# P17 IA
# ================================================================
s = slide()
header(s, '04 产品框架 / 信息架构', '极简主菜单：四个入口 + 学生档案，不把功能堆给家长', VIOLET)
card(s, 0.75, 1.52, 5.80, 3.92, '主菜单首页（低认知负荷）',
     [P('【顶部】学生档案栏：一键切换 / 新增（晨晨 5 岁 · 小宇 4 岁）', 10.4, False, INK2, after=10),
      P('【入口 1】开始沟通训练 → 极简儿童沟通板', 10.4, False, INK2, after=10),
      P('【入口 2】学习数据与评估 → 流水、7 日趋势、事前/过程/事后量表', 10.4, False, INK2, after=10),
      P('【入口 3】制作与管理卡片 → 拍摄制卡、模板库、AIGC 生图、显隐控制', 10.4, False, INK2, after=10),
      P('【入口 4】语音与系统设置 → 语速、大卡模式、离线备份', 10.4, False, INK2, after=10),
      P('【底部】一键进入儿童模式 + 今日已沟通次数', 9.6, True, BLUE)],
     accent=BLUE)
card(s, 6.78, 1.52, 5.80, 3.92, '分模块页面（本次新增两项）',
     [P('儿童沟通板：情境胶囊 + 起始卡 + 颜色槽位句条 + 递卡交换 + “请跟着我说”按钮', 10.4, False, INK2, after=10),
      P('学习数据：按档案沉淀每次沟通时间、句子、情境、独立/引导；一键导出 CSV / IEP', 10.4, False, INK2, after=10),
      P('★ 语法卡库：按 V1–V5 版本与词性浏览，可一键克隆为模板', 9.6, True, VIOLET, after=6),
      P('★ 共创投稿：领取主题包 → 上传卡组 → 查看审核进度与采购状态', 9.6, True, VIOLET, after=6),
      P('设置页：家长锁、使用时长提醒、离线备份状态', 9.6, False, INK2)],
     accent=VIOLET)
band(s, 5.62, '设计原则', '入口不超过四个、层级不超过两层：家长记得住，孩子才不会被误触。', VIOLET, h=0.64)

# ================================================================
# P18 交互闭环（7 步）
# ================================================================
s = slide()
header(s, '04 产品框架 / 核心交互', '七步闭环：在 Phase IV 句条之后，多了一步“跟读”', VIOLET)
steps = [
    ('1', '产生动机', '儿童感到饥饿或想玩，视线投向沟通板。'),
    ('2', '目标锁定', '情境推荐栏或分类网格中定位目标卡（如【牛奶】）。'),
    ('3', '组装句条', '点击/拖拽入句条，形成“我 + 要 + 一杯 + 牛奶”，槽位按词性显色。'),
    ('4', '触发发音', '点“朗读整句”，逐卡高亮 + 0.85x 慢速朗读。'),
    ('5', '实体强化', '沟通伙伴给实物；先兑现强化，不附加任何条件。'),
    ('6', '静默存证', '毫秒级记录时间、卡片序列、情境、独立/引导。'),
    ('7', '跟读迁移', '成人点“请跟着我说”：分级示范 → 录音 → 评分 → 社会性强化。'),
]
for i, (num, t, d) in enumerate(steps):
    y = 1.46 + i * 0.70
    hl = i == 6
    rect(s, 0.75, y, 11.83, 0.62, fill=VIOLET_S if hl else WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
    chip(s, 0.92, y + 0.12, 0.38, 0.38, num, VIOLET if hl else BLUE, WHITE, size=10)
    text(s, 1.45, y + 0.04, 1.35, 0.54, [P(t, 10.2, True, VIOLET if hl else INK)], anchor=MSO_ANCHOR.MIDDLE)
    text(s, 2.85, y + 0.04, 9.55, 0.54, [P(d, 9.6, False, INK2)], anchor=MSO_ANCHOR.MIDDLE)
text(s, 0.75, 6.52, 11.8, 0.30, [P('与原始 PECS 的差别：第 7 步是“加餐”，不是“门票”——强化物永远先给。', 9.0, True, VIOLET)])

# ================================================================
# P19 无障碍设计
# ================================================================
s = slide()
header(s, '04 产品框架 / 设计规范', '面向低功能 ASD 儿童的界面红线', VIOLET)
rules = [
    ('色彩与视觉低噪', ['• 禁用荧光高饱和与霓虹背景。', '• 米白 + 天青底色，降低焦躁。', '• 去掉一切无意义渐变与装饰。',
                    '• 对比度 ≥ 4.5:1，避免低对比灰字。'], BLUE),
    ('大靶心与防误触', ['• 卡片 100—120px，圆角 16px。', '• 点选 + 拖拽双模，兼容精细动作落后。', '• 句条最多 6 卡，防止无限堆叠。',
                    '• 家长设置入口需算术题，防误触。'], TEAL),
    ('文字拼音双通道', ['• 卡面标配带调拼音。', '• 高对比大字，优先无衬线。', '• 三声加粗提示（发音最难）。',
                    '• 字号 ≥ 28pt，拼音不与汉字抢视觉。'], AMBER),
    ('多模态即时反馈', ['• 朗读逐卡柔和高亮。', '• 建立“图—音—字—物”联结。', '• 杜绝刺耳音效，音量家长可控。',
                    '• 音量上限保护，防耳机突然爆音。'], VIOLET),
]
for i, (t, lines, c) in enumerate(rules):
    card(s, 0.75 + i * 2.99, 1.52, 2.80, 3.80, t, [P(x, 10.6, False, INK2, after=14) for x in lines], accent=c, title_size=11.6)
rect(s, 0.75, 5.52, 11.83, 0.84, fill=ROSE_S, line=None, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
text(s, 0.98, 5.52, 11.4, 0.84,
     [P('新增一条：跟读反馈也要“低刺激”——用星星逐颗亮、声波柱状图，不用红叉、不用分数大字，避免把“发音”变成考试。', 9.8, True, ROSE)],
     anchor=MSO_ANCHOR.MIDDLE)

# ================================================================
# P20 语法卡版本体系（核心）
# ================================================================
s = slide()
header(s, '04 产品框架 / 汉语语法卡片', '汉语语法卡片版本体系：V1 单词 → V5 脚本，逐层补齐', ROSE,
       badge='教师意见 ①')
vers = [
    ('V1', '单词卡', 'Phase I–II', '水 · 饼干 · 球 · 妈妈', '核心词 80 张，先建立“交换即有效”', BLUE, BLUE_S),
    ('V2', '双词组合', 'Phase III–IV 前段', '喝水 · 吃苹果 · 大苹果', '动宾、偏正两类组合，句长 2 词', TEAL, TEAL_S),
    ('V3', '槽位句', 'Phase IV', '我＋要＋一＋杯＋水', '槽位：谁 / 情态 / 数量 / 量词 / 对象', VIOLET, VIOLET_S),
    ('V4', '扩展句法', 'Phase V', '把球给妈妈 · 给我苹果 · 我不要这个', '虚词与体标记：把/给/不/了/着/过', AMBER, AMBER_S),
    ('V5', '情境脚本', 'Phase VI', '你好 · 帮帮我 · 我不要 · 先…然后…', '轮次对话与叙事，补语用短板', ROSE, ROSE_S),
]
for i, (v, name, ph, ex, note, c, cs) in enumerate(vers):
    y = 1.48 + i * 1.02
    rect(s, 0.75, y, 7.55, 0.92, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
    rect(s, 0.75, y, 0.80, 0.92, fill=c, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
    rect(s, 1.30, y, 0.25, 0.92, fill=c)
    text(s, 0.75, y, 0.80, 0.92, [P(v, 13, True, WHITE, align=PP_ALIGN.CENTER)], anchor=MSO_ANCHOR.MIDDLE)
    text(s, 1.68, y + 0.09, 1.25, 0.28, [P(name, 10.4, True, INK)])
    text(s, 1.68, y + 0.40, 1.30, 0.24, [P(ph, 7.6, True, c)])
    text(s, 3.05, y + 0.08, 2.60, 0.76, [P(ex, 8.4, False, INK2, spacing=1.1)])
    text(s, 5.80, y + 0.08, 2.35, 0.80, [P(note, 8.2, False, INK3, spacing=1.1)])

# 右侧三块
right = [
    ('与 PECS 六阶段对齐', 'V1–V2 → I–III（交换与辨别）\nV3 → IV（句子条）\nV4 → V（应答扩展）\nV5 → VI（自发评论）', BLUE),
    ('卡量规划 234 张', '词卡 80 · 组合 60 · 句模 24\n功能词 40 · 脚本 30\n每套必含 ≥1 句式模板卡', TEAL),
    ('验收指标', '平均句长 ≥3.5 词\n虚词正确率 ≥80%\n脚本完成 ≥3 轮', VIOLET),
]
for i, (t, d, c) in enumerate(right):
    y = 1.48 + i * 1.74
    card(s, 8.55, y, 4.03, 1.60, t, [P(line, 8.6, False, INK2, after=2) for line in d.split('\n')], accent=c, title_size=10.4, body_size=8.6, pad=0.16, anchor=MSO_ANCHOR.MIDDLE)
notes(s, '这页是老师第一条意见的正面回答。核心逻辑：汉语没有形态屈折，语法靠语序 + 虚词 + 量词；'
         '所以我们把卡片版本化：V1 单词、V2 双词、V3 槽位句、V4 扩展句法（把字句、体标记、否定）、V5 情境脚本。'
         '每一版都对应 PECS 的一个阶段，并且给出卡量和验收指标——这样“完善不完善”就是可测量的。')

# ================================================================
# P21 卡片视觉语法规范
# ================================================================
s = slide()
header(s, '04 产品框架 / 卡片规范', '一张卡片的视觉语法：图、音、字、色四层信息各司其职', ROSE,
       badge='教师意见 ①③')
# mock card
cx, cy, cw = 0.95, 1.50, 3.30
rect(s, cx, cy, cw, cw, fill=WHITE, line=VIOLET, lw=4, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
text(s, cx + 0.30, cy + 0.14, cw - 0.60, 0.28, [P('bǎ', 13, True, INK2, align=PP_ALIGN.CENTER)])
text(s, cx + 0.30, cy + 0.42, cw - 0.60, 0.22, [P('拼音 · 带调 · 三声加粗', 7.4, False, INK3, align=PP_ALIGN.CENTER)])
rect(s, cx + 0.30, cy + 0.72, cw - 0.60, 1.32, fill=RGBColor(0xF1, 0xF5, 0xFA), line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
text(s, cx + 0.30, cy + 0.72, cw - 0.60, 1.32,
     [P('图像层', 10.5, True, INK3, align=PP_ALIGN.CENTER, after=2),
      P('单主体 60–70%', 7.0, False, INK3, align=PP_ALIGN.CENTER),
      P('白底 · 左上光源', 7.0, False, INK3, align=PP_ALIGN.CENTER)],
     anchor=MSO_ANCHOR.MIDDLE)
text(s, cx + 0.30, cy + 2.10, cw - 0.60, 0.62, [P('把', 30, True, INK, align=PP_ALIGN.CENTER)])
chip(s, cx + 0.18, cy + 2.86, 1.02, 0.26, '功能词', VIOLET_S, VIOLET, size=7.6)
text(s, cx + 1.28, cy + 2.86, 1.85, 0.26, [P('色边 = 词性（紫灰）', 7.2, False, INK3)], anchor=MSO_ANCHOR.MIDDLE)
text(s, cx, 4.88, 3.4, 0.26, [P('示例：V4 把字句中的功能词卡', 7.8, False, INK3)])

specs = [
    ('① 画布与安全区', '1:1 画布，导出 1024px；安全区 8%；圆角 24px；描边 6px'),
    ('② 词性色边', '句首/人称 蓝 · 动作 绿 · 对象 橙 · 特征 天蓝 · 功能词 紫灰 · 数量 黄 · 量词 米棕'),
    ('③ 拼音与声调', '带调拼音；三声加粗（普通话 ASD 儿童三声准确率最低，Wu 2020）'),
    ('④ 图像规范', '单主体占 60–70%、无背景杂物、统一左上光源；从实物照片过渡到线描'),
    ('⑤ 图文分层', '图像层与文字层分离：AIGC 只重绘图，版式由模板保证不漂移'),
    ('⑥ 成套配比', '每套 ≥1 句式模板卡 + ≥1 功能词卡 + ≥3 情境名词卡'),
]
for i, (t, d) in enumerate(specs):
    y = 1.50 + i * 0.70
    text(s, 4.60, y, 2.25, 0.28, [P(t, 9.8, True, INK)])
    text(s, 6.90, y, 5.65, 0.64, [P(d, 8.8, False, INK2, spacing=1.1)])
# 色标行
colors = [('句首/人称', BLUE), ('动作', TEAL), ('对象', RGBColor(0xD9, 0x7A, 0x1F)), ('特征', RGBColor(0x2B, 0x8C, 0xC4)),
          ('功能词', VIOLET), ('数量', RGBColor(0xC9, 0x9A, 0x12)), ('量词', RGBColor(0x9A, 0x6B, 0x3F))]
text(s, 0.95, 5.42, 4.4, 0.24, [P('Fitzgerald 色标 · 汉语适配版（词性 = 颜色 = 句条槽位）', 8.6, True, INK3)])
for i, (name, c) in enumerate(colors):
    x = 0.95 + i * 1.66
    rect(s, x, 5.72, 0.22, 0.22, fill=c, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.3)
    text(s, x + 0.28, 5.70, 1.32, 0.26, [P(name, 8.2, False, INK2)])
notes(s, '老师说“中文语法下卡片设计是否完善”，除了卡的种类，还有卡的规格。这一页给的是可交付的规范：画布、色边、拼音、图像、图文分层、成套配比。'
         '所有家长和 AIGC 都按这套规范产出，风格才可能一致。')

# ================================================================
# P22 技术栈
# ================================================================
s = slide()
header(s, '05 关键技术 / 技术栈', '双栈：Web PWA + 微信小程序，零重框架、离线优先', TEAL)
card(s, 0.75, 1.52, 5.80, 3.92, 'Web 原型 / PWA',
     [P('• HTML5 + CSS3（Flex/Grid）+ 原生 ES6+，无重框架，老旧安卓机秒开。', 10.4, False, INK2, after=10),
      P('• 触控：Pointer Events + Drag & Drop + Touch，兼容鼠标 / 触控笔 / 单指。', 10.4, False, INK2, after=10),
      P('• 数据：LocalStorage + IndexedDB 本地沙箱。', 10.4, False, INK2, after=10),
      P('• 图表：原生 SVG 渲染，不引第三方图表包。', 10.4, False, INK2, after=10),
      P('• 语音：Web Speech API；录音用 MediaRecorder。', 9.6, False, INK2)],
     accent=BLUE)
card(s, 6.78, 1.52, 5.80, 3.92, '微信小程序',
     [P('• 原生 WXML + WXSS + JS，扫码即用，免安装。', 10.4, False, INK2, after=10),
      P('• wx.chooseMedia 原生相机；RecorderManager 录音。', 10.4, False, INK2, after=10),
      P('• 本地缓存持久化；离线纯本地运行，零流量。', 10.4, False, INK2, after=10),
      P('• 可选云评测：仅在家长授权后调用（默认关闭）。', 10.4, False, INK2, after=10),
      P('• 卡包通过 wx.saveFile / 分享实现跨机迁移。', 9.6, False, INK2)],
     accent=TEAL)
band(s, 5.62, '选型原则', '能在旧安卓机上 1 秒打开，比用最新框架更重要——干预现场没有“等加载”的耐心。', TEAL, h=0.64)

# ================================================================
# P23 推荐算法
# ================================================================
s = slide()
header(s, '05 关键技术 / 推荐算法', '情境感知：让对的那张卡，1 秒内出现在第一屏', TEAL)
rect(s, 0.75, 1.50, 11.83, 1.02, fill=INK, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
text(s, 1.00, 1.50, 11.3, 1.02,
     [P('Score(Ci) = α·Match(Context, Ci) + β·Match(TimeSlot, Ci) + γ·Σ e^(−λ·Δt) + δ·IsAlways(Ci)', 11.4, True, WHITE)],
     anchor=MSO_ANCHOR.MIDDLE)
factors = [
    ('情境匹配 α=0.5', '选中“进餐”时，带 meal / snack 标签的卡加 +50 分。'),
    ('时段感知 β=0.3', '7:00–9:30 早餐（牛奶/面包）；12:00–13:30 午餐（米饭/喝水/如厕）；20:00–21:30 洗漱（刷牙/睡觉）。'),
    ('频次衰减 γ=0.2', '统计 7 天内主动沟通次数，指数衰减加权，高频词自动置顶。'),
    ('语法槽位 δ 新增', '句条已选“数量”时，下一屏优先推荐量词卡；已选“把”时优先推荐受事名词。'),
]
for i, (t, d) in enumerate(factors):
    y = 2.70 + i * 0.98
    rect(s, 0.75, y, 11.83, 0.84, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
    text(s, 0.98, y + 0.06, 2.35, 0.72, [P(t, 9.8, True, BLUE)], anchor=MSO_ANCHOR.MIDDLE)
    text(s, 3.40, y + 0.06, 8.95, 0.72, [P(d, 9.4, False, INK2)], anchor=MSO_ANCHOR.MIDDLE)
text(s, 0.75, 6.74, 11.8, 0.26, [P('效果：平均找词时间从约 3 分钟降到 1 秒内（本项目可用性测试）。', 8.6, False, INK3)])

# ================================================================
# P24 TTS + 数据
# ================================================================
s = slide()
header(s, '05 关键技术 / 语音与数据', '离线 TTS + 静默留痕：语音要可控，数据要无感', TEAL)
card(s, 0.75, 1.52, 5.80, 3.92, '家长可控的 TTS',
     [P('• 毫秒级离线合成，断网可用。', 10.4, False, INK2, after=10),
      P('• 语速 0.5x—1.3x，默认 0.85x（听觉过敏 / 加工延迟）。', 10.4, False, INK2, after=10),
      P('• 音色平缓：中文童声 / 温柔女声；支持家长真人录音替换。', 10.4, False, INK2, after=10),
      P('• 逐卡高亮随音流转，强化图—音对应。', 10.4, False, INK2, after=10),
      P('• 音量与音调独立可调，家长可一键“静音试卡”。', 9.6, False, INK2)],
     accent=TEAL)
card(s, 6.78, 1.52, 5.80, 3.92, '无感行为追踪',
     [P('• 每次朗读整句自动写入结构化日志：时间、卡序列、情境、独立/引导。', 10.4, False, INK2, after=10),
      P('• 看板：沟通频次折线、Top5 高频卡、句长趋势、失败/放弃点。', 10.4, False, INK2, after=10),
      P('• 新增：跟读日志（评分、尝试次数、音频引用）。', 10.4, False, INK2, after=10),
      P('• 导出：CSV / IEP 报告片段；匿名化开关供科研导出。', 9.6, False, INK2)],
     accent=BLUE)
band(s, 5.62, '一句话', '语音是输入，数据是输出：一个负责让孩子听见，一个负责让老师看见。', BLUE, h=0.64)

# ================================================================
# P25 拍照制卡 + 本地优先
# ================================================================
s = slide()
header(s, '05 关键技术 / 制卡与安全', '3 秒制卡：拍照 → 抠图套版 → 自动注音 → 入卡库', TEAL)
card(s, 0.75, 1.52, 5.80, 3.92, '制卡流水线（本次升级）',
     [P('• 拍摄 / 选图 → 主体居中裁剪（1:1）。', 10.4, False, INK2, after=10),
      P('• 一键抠图 → 套用模板（底色 / 描边 / 色边 / 圆角）。', 10.4, False, INK2, after=10),
      P('• 输入汉字 → 自动注音（含多音字校正）→ 选词性与语法槽。', 10.4, False, INK2, after=10),
      P('• 压缩至 256×256 / 约 15KB，画质与体积平衡。', 10.4, False, INK2, after=10),
      P('• 可一键“克隆为同套模板新卡”，保证整组一致。', 9.6, False, INK2)],
     accent=AMBER)
card(s, 6.78, 1.52, 5.80, 3.92, '本地优先与交付形态',
     [P('• 照片、评分、日志驻留本机；默认不上传。', 10.4, False, INK2, after=10),
      P('• 卡包 JSON（含语法元数据）一键导出 / 导入。', 10.4, False, INK2, after=10),
      P('• 交付：PWA 安装包、Windows 桌面启动器、Android APK、小程序。', 10.4, False, INK2, after=10),
      P('• 敏感能力（云评测 / AIGC 生图）默认关闭，需家长显式开启。', 9.6, False, INK2)],
     accent=TEAL)
band(s, 5.62, '安全原则', '所有“聪明”的能力都可以关掉——家长关得掉，才敢放心给孩子用。', TEAL, h=0.64)

# ================================================================
# P26 评估闭环
# ================================================================
s = slide()
header(s, '05 关键技术 / 评估闭环', '事前—过程—事后：把文献量表装进软件，而不是写在 PPT 上', TEAL)
blocks = [
    ('1 事前基线 Pre', '· Vineland 适应行为基线\n· ABC 五维度前测\n· 5 题互动词汇前测（听音选图）\n· 发声基线：3 分钟自由游戏录音计数\n· PECS 阶段起点判定（I–VI）\n· 家长问卷：家庭沟通机会清单', BLUE),
    ('2 过程监测 Process', '· PECS Phase I–VI 达成度\n· 独立 vs 提示（prompt level）\n· Vocal Mands 与挑战行为频次\n· 跟读：尝试率 / 声韵调准确率 / 潜伏期\n· 每次尝试的提示等级与延迟\n· 每周记录“本周最长句”', AMBER),
    ('3 事后复测 Post', '· ABC 五维度后测\n· 词汇复测（VOC EXP / AUD）\n· 自动生成前后对比柱图\n· 对照文献基准（ABC 86.5→61.0）\n· 跟读四维评分前后对比\n· 1 页可打印 IEP 摘要', TEAL),
]
for i, (t, d, c) in enumerate(blocks):
    x = 0.75 + i * 4.02
    rect(s, x, 1.52, 3.78, 3.80, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.05)
    rect(s, x, 1.52, 3.78, 0.46, fill=c, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.12)
    rect(s, x, 1.75, 3.78, 0.23, fill=c)
    text(s, x + 0.18, 1.52, 3.45, 0.46, [P(t, 10.6, True, WHITE)], anchor=MSO_ANCHOR.MIDDLE)
    text(s, x + 0.22, 2.12, 3.38, 3.05, [P(line, 10.8, False, INK2, after=14) for line in d.split('\n')])
band(s, 5.52, '关键改动', '把“跟读”作为独立过程指标纳入评估闭环——它既能证明口语迁移，也能反过来验证卡片体系是否真的在教句子。', TEAL, h=0.82)

# ================================================================
# P27 2025 实验缺口（核心）
# ================================================================
s = slide()
header(s, '06 实验缺口 / 诊断', '2025 国内实验：交流指标全面上升，说话的意愿却下降了', ROSE,
       badge='教师意见 ②')
data = [
    ['指标类别', '具体指标', '2025 实验方向', '文献佐证'],
    ['交流能力（提升）', '图片交换频次 / 主动发起 / 句条长度', '显著上升 ↑', 'Huang 2025：交流 SMD=0.94'],
    ['交流能力（提升）', '挑战性行为频次', '显著下降 ↓', 'Tamanaha 2023：ABC 总分 p<0.001'],
    ['口语产出（未提升）', '自发发声频次', '下降或持平', 'Flippin 2010：言语增益“小到负”'],
    ['口语产出（未提升）', '说话意愿（家长/教师评定）', '下降 ↓', 'Brignell 2018：无口语频率证据'],
    ['口语产出（未提升）', '语言发展标准化得分', '不显著（SMD=0.44）', 'Huang 2025：95%CI −0.53~1.41'],
]
table(s, 0.75, 1.52, 7.35, 3.35, data, [1.55, 2.55, 1.55, 1.70],
      body_font=8.4, head_font=8.6, first_bold=True)
mech = [
    ('① 替代效应', '点卡比说话省力，说话变得“没必要”（反应效率）。'),
    ('② 强化错位', '实物强化跟着“点卡”走，发声没有被单独强化。'),
    ('③ TTS 代劳', '系统替孩子说了，孩子少了自己发声的机会。'),
    ('④ 环节缺失', 'PECS 协议本身不含仿说（echoic）训练。'),
]
for i, (t, d) in enumerate(mech):
    x = 8.35 + (i % 2) * 2.14
    y = 1.52 + (i // 2) * 1.72
    rect(s, x, y, 2.02, 1.60, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
    text(s, x + 0.14, y + 0.12, 1.76, 0.26, [P(t, 9.0, True, ROSE)])
    text(s, x + 0.14, y + 0.44, 1.76, 1.08, [P(d, 8.6, False, INK2, spacing=1.12)])
rect(s, 0.75, 5.12, 7.35, 0.95, fill=ROSE_S, line=None, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
text(s, 0.95, 5.12, 7.0, 0.95,
     [P('本项目 4 周可用性测试：自发口语模仿率 12.5% → 46.8%（短期刺激有效）；', 8.8, True, ROSE, after=2),
      P('但大样本 2025 实验显示说话意愿下降 → 说明缺的是“可持续的迁移机制”，不是一次刺激。', 8.8, False, INK2)],
     anchor=MSO_ANCHOR.MIDDLE)
rect(s, 8.35, 5.12, 4.16, 0.95, fill=INK, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
text(s, 8.55, 5.12, 3.8, 0.95,
     [P('结论：不是电子 PECS 无效，', 9.6, True, WHITE, after=2),
      P('而是缺“从 AAC 到口语”的迁移设计。', 9.6, True, WHITE)],
     anchor=MSO_ANCHOR.MIDDLE)
text(s, 0.75, 6.20, 11.83, 0.44,
     [P('注：指标方向依据指导教师反馈的 2025 年国内实验（具体效应量与样本量待补原始报告），文献列用于交叉复核。', 7.8, False, INK3, spacing=1.1)])
notes(s, '这是老师第二条意见的核心页。先把事实摆清楚：交流类指标确实上升，口语类指标不升甚至下降，而且国际 meta 与中国 meta 都是这个结论。'
         '再给四个机制解释：替代、强化错位、TTS 代劳、协议缺仿说。最后落到一句——不是工具无效，是缺迁移设计。')

# ================================================================
# P28 跟读流程（核心）
# ================================================================
s = slide()
header(s, '06 实验缺口 / 解决方案', '「请跟着我说」：七步跟读流程，先给强化，再要发声', ROSE,
       badge='教师意见 ②')
steps = [
    ('S1', '先兑现强化', '交换成功立即给实物；跟读永不作为获得强化物的条件。'),
    ('S2', '一键进入', '成人点“请跟着我说”，进入 30 秒跟读模式，界面只留目标卡与麦克风。'),
    ('S3', '分级示范', '音节 → 词 → 整句三段可选，语速 0.85x，先慢后常速。'),
    ('S4', '儿童仿说', '3 秒录音窗口，允许重录 2 次；无反应也视为一次有效记录（记录“未发声”）。'),
    ('S5', '端侧评分', '声母 / 韵母 / 声调 / 整词四维打分，即时反馈用星星与声波，不用红叉。'),
    ('S6', '社会性强化', '成人夸赞 + 击掌；连续 3 次未成 → 自动降级到音节级或退出，保护开口意愿。'),
    ('S7', '数据留痕', '尝试次数、提示等级、四维评分、音频引用写入本地日志，供趋势与科研分析。'),
]
for i, (tag, t, d) in enumerate(steps):
    y = 1.46 + i * 0.70
    rect(s, 0.75, y, 8.30, 0.62, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
    chip(s, 0.90, y + 0.14, 0.44, 0.34, tag, ROSE if i in (4, 5) else TEAL, WHITE, size=8.4)
    text(s, 1.48, y + 0.04, 1.55, 0.54, [P(t, 9.8, True, INK)], anchor=MSO_ANCHOR.MIDDLE)
    text(s, 3.05, y + 0.04, 5.85, 0.54, [P(d, 8.8, False, INK2, spacing=1.05)], anchor=MSO_ANCHOR.MIDDLE)

card(s, 9.30, 1.46, 3.28, 2.58, '循证锚点',
     [P('• Tarbox 2009：链式仿说可提升仿说复杂度（音节→词→句）。', 9.2, False, INK2, after=7),
      P('• Neimy 2020：即时社会性强化显著提高发声与仿说。', 9.2, False, INK2, after=7),
      P('• Alzrayer 2020：Phase IV + 合成语音 + 渐进延迟可促发口语请求。', 8.6, False, INK2)],
     accent=TEAL, title_size=10.2, body_size=8.6, pad=0.16, anchor=MSO_ANCHOR.MIDDLE)
card(s, 9.30, 4.22, 3.28, 2.12, '设计红线',
     [P('• 不惩罚、不强制、不打断交换。', 9.2, False, INK2, after=7),
      P('• 三次未成即降级或退出。', 9.2, False, INK2, after=7),
      P('• 只记录不评价：避免“发音打分”变成压力。', 8.6, False, INK2)],
     accent=ROSE, title_size=10.2, body_size=8.6, pad=0.16, anchor=MSO_ANCHOR.MIDDLE)
notes(s, '跟读不是“加一节口语课”，而是挂在交换之后的一个 30 秒小环节。三个设计要点：一，强化物先给，跟读是加餐；'
         '二，分级示范，从音节到整句；三，三次不成就降级，绝不能让孩子觉得“开口=挫败”。'
         '右下的红线请评委注意——这一条是我们和市面上“AI 发音打分”最大的区别。')

# ================================================================
# P29 跟读数据模型与指标（核心）
# ================================================================
s = slide()
header(s, '06 实验缺口 / 数据设计', '跟读数据怎么记：一条日志 = 一次可复算的科研样本', ROSE,
       badge='教师意见 ②')
rect(s, 0.75, 1.48, 6.05, 4.55, fill=RGBColor(0x0F, 0x1F, 0x33), shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.04)
code = [
    'utterance_log {',
    '  log_id, child_id, session_id, ts,',
    '  target: { text:"一杯水", pinyin:"yì bēi shuǐ",',
    '            units:["yī","bēi","shuǐ"], level:"phrase" },',
    '  prompt: { type:"echoic", level:"full|partial|independent",',
    '            delay_ms:1200, attempt_no:2 },',
    '  audio:  { ref:"local://enc/…", dur_ms:900,',
    '            latency_ms:640, rms_db:-22.4 },',
    '  score:  { initial:0.93, final:0.88, tone:0.67,',
    '            whole:0.82, conf:0.91 },',
    '  asr:    { text:"一杯水", conf:0.86 },',
    '  outcome:{ success:true, reinforced:true },',
    '  context:"meal",',
    '  cards:["core_want","num_one","mw_bei","n_water"]',
    '}',
]
text(s, 0.95, 1.62, 5.65, 4.25,
     [P(line, 8.0, False, RGBColor(0xD6, 0xE4, 0xF5), after=0, spacing=1.10, font=MONO) for line in code])
text(s, 0.95, 5.68, 5.6, 0.26, [P('字段说明：level = 音节/词/短语/整句；prompt.level = 提示强度；conf = 引擎置信度', 7.4, False, RGBColor(0x9F, 0xB6, 0xCC))])

metrics = [
    ('跟读尝试率', '跟读次数 ÷ 提示次数', '孩子愿不愿意跟着说'),
    ('独立仿说率', '独立完成 ÷ 总尝试', '提示是否在退坡'),
    ('声调准确率', '声调正确音节 ÷ 目标音节', '普通话最难的一维'),
    ('发声潜伏期', '示范结束 → 首个音（ms）', '反应速度与动机'),
    ('AAC→口语迁移率', '无提示口语请求 ÷ 总请求', '替代是否变成迁移'),
    ('平均句长 MLU', '总词数 ÷ 话语数', '句子能力是否真的在长'),
]
for i, (name, formula, use) in enumerate(metrics):
    x = 7.05 + (i % 2) * 2.80
    y = 1.48 + (i // 2) * 1.52
    rect(s, x, y, 2.66, 1.38, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
    text(s, x + 0.14, y + 0.10, 2.38, 0.26, [P(name, 9.2, True, ROSE)])
    text(s, x + 0.14, y + 0.40, 2.38, 0.46, [P(formula, 7.6, False, INK2, spacing=1.05)])
    text(s, x + 0.14, y + 0.92, 2.38, 0.40, [P(use, 7.6, False, INK3, spacing=1.05)])
rect(s, 0.75, 6.18, 11.83, 0.60, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
text(s, 0.95, 6.18, 11.4, 0.60,
     [P('隐私与伦理：录音默认本机 AES-GCM 加密、不上传；科研使用需监护人二次知情同意 + 匿名 ID；可一键撤回删除（PIPL 敏感个人信息 / 未成年人保护）。', 8.2, True, INK2)],
     anchor=MSO_ANCHOR.MIDDLE)
notes(s, '老师要求“记录语音和反馈数据方便后续科研与能力分析”。这一页就是数据契约：一条日志要能复算出六个指标，'
         '而且音频默认不出设备。科研导出只导分数和结构化字段，音频要单独二次授权。')

# ================================================================
# P30 模板 + AIGC 流水线（核心）
# ================================================================
s = slide()
header(s, '07 共创生态 / 卡片模板', '开发者给模板：4 套画风，让家长“选”，不让家长“设计”', VIOLET,
       badge='教师意见 ③')
styles = [
    ('实物照片', 'V1 起步 / 真实物优先\n≈80 张', BLUE),
    ('扁平矢量', 'V2–V3 / 句条与槽位\n≈60 张', TEAL),
    ('软陶黏土', '低龄吸引 / 强化物\n≈40 张', AMBER),
    ('线描简笔', '抽象过渡 / 泛化\n≈20 张', VIOLET),
]
text(s, 0.75, 1.44, 5.6, 0.26, [P('模板族（对应 Fahliza 2024“照片 → 线描”的过渡建议）', 8.6, True, INK3)])
for i, (t, d, c) in enumerate(styles):
    x = 0.75 + i * 1.46
    rect(s, x, 1.72, 1.34, 1.14, fill=WHITE, line=c, lw=1.6, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
    text(s, x, 1.82, 1.34, 0.26, [P(t, 8.6, True, c, align=PP_ALIGN.CENTER)])
    text(s, x + 0.06, 2.12, 1.22, 0.66, [P(d, 7.2, False, INK3, align=PP_ALIGN.CENTER, spacing=1.05)])

text(s, 6.65, 1.44, 5.8, 0.26, [P('AIGC 流水线：家长只需三步，不写 prompt', 8.6, True, INK3)])
steps = ['选模板（4 选 1）', '输入词（系统自动出 prompt）', '生成 4 候选', '版式后处理（抠图/白底/色边/拼音）', '一键入卡库']
for i, st in enumerate(steps):
    y = 1.72 + i * 0.62
    chip(s, 6.65, y, 0.34, 0.34, str(i + 1), VIOLET, WHITE, size=8.6)
    text(s, 7.10, y + 0.02, 4.95, 0.34, [P(st, 8.8, False, INK2)], anchor=MSO_ANCHOR.MIDDLE)
    if i < len(steps) - 1:
        rect(s, 6.80, y + 0.36, 0.04, 0.26, fill=LINE)

card(s, 0.75, 3.10, 5.72, 3.10, '风格一致性五道锁（关键）',
     [P('① 固定底模 + 每套模板一个 LoRA（或 IP-Adapter 参考图）。', 8.8, False, INK2, after=6),
      P('② 固定 seed 池与采样参数，避免每次“开盲盒”。', 8.8, False, INK2, after=6),
      P('③ prompt 锁定风格 / 视角 / 光源词，家长不可改。', 8.8, False, INK2, after=6),
      P('④ 版式后处理强制统一：图像层与文字层分离，版式永不漂移。', 8.8, False, INK2, after=6),
      P('⑤ 入库前做 CLIP / DINO 相似度校验（≥阈值），否则重生成或转人工。', 8.8, False, INK2)],
     accent=VIOLET, title_size=11.2, body_size=8.8)
rect(s, 6.65, 4.90, 5.93, 1.30, fill=VIOLET_S, line=None, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
text(s, 6.85, 4.96, 5.55, 1.18,
     [P('为什么一定要“锁”？家长能力参差不齐，问题不在“不会画”，而在“画得不一致”。', 8.6, True, VIOLET, after=3),
      P('同一套卡里出现三种画风、五种底色，孩子就无法把注意力放在“词”上。所以：模板定版式、AIGC 定图像、五道锁保风格，家长只负责“选”和“拍”。', 8.6, False, INK2, spacing=1.12)],
     anchor=MSO_ANCHOR.MIDDLE)
notes(s, '第三条意见的答法：不是要求家长会画图，而是把“设计权”收回到模板里。四套画风覆盖从照片到线描的过渡；'
         'AIGC 只负责图像，版式由后处理强制统一；五道锁保证同一套卡看起来像一套。')

# ================================================================
# P31 家长共创与有奖采购（核心）
# ================================================================
s = slide()
header(s, '07 共创生态 / 审核与采购', '家长共创：投稿 → 审核 → 试用 → 有奖采购 → 反哺模板', VIOLET,
       badge='教师意见 ③')
flow = ['领取主题包', '投稿 12–20 张', '机器初筛', '双人复审', '家庭试用 2 周', '过审上架', '奖励结算']
for i, f in enumerate(flow):
    x = 0.75 + i * 1.71
    shp = rect(s, x, 1.50, 1.55, 0.72, fill=VIOLET if i in (3, 6) else WHITE,
               line=VIOLET if i in (3, 6) else LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.14)
    text(s, x + 0.04, 1.50, 1.47, 0.72,
         [P(f, 7.8, True, WHITE if i in (3, 6) else INK, align=PP_ALIGN.CENTER, spacing=1.05)],
         anchor=MSO_ANCHOR.MIDDLE)
    if i < len(flow) - 1:
        arrow(s, x + 1.58, 1.78, 0.10, 0.16, LINE)

text(s, 0.75, 2.38, 5.6, 0.26, [P('审核评分表（100 分制，≥80 分过审）', 9.0, True, INK)])
data = [
    ['维度', '权重', '看什么'],
    ['语法与用词', '25', '词性正确、量词搭配、拼音声调'],
    ['视觉一致性', '20', '模板合规、色边、构图、光源'],
    ['情境实用性', '20', '是否覆盖高频需求、可复用'],
    ['儿童吸引度', '15', '试用期点击与偏好'],
    ['合规与版权', '10', '无品牌/人脸/未授权 IP，AIGC 标注'],
    ['可复用性', '10', '可直接套用到其他家庭'],
]
table(s, 0.75, 2.64, 5.80, 2.85, data, [1.55, 0.72, 3.53], body_font=8.2, head_font=8.6, first_bold=True)
text(s, 0.75, 5.56, 5.80, 0.50,
     [P('复审：特教 1 人 + 设计 1 人独立打分，分歧 >10 分交第三方仲裁；试用期记录点击与放弃点。', 7.8, False, INK3, spacing=1.12)])

card(s, 6.78, 2.38, 5.80, 2.30, '有奖采购：让好作品有出口',
     [P('• 基础稿酬：¥300 / 套（12–20 张，含 1 张句式模板卡）。', 8.6, False, INK2, after=4),
      P('• 下载分成：5%；进入官方模板库再奖 ¥500。', 8.6, False, INK2, after=4),
      P('• 认证与署名：“共创设计师”标识 + 卡包署名 + 年度榜单。', 8.6, False, INK2, after=4),
      P('• 版权：家长保留署名，平台获非独占使用权，可撤回下架。', 8.6, False, INK2)],
     accent=AMBER, title_size=10.6, body_size=8.6, pad=0.16, anchor=MSO_ANCHOR.MIDDLE)
card(s, 6.78, 4.80, 5.80, 1.48, '质量门禁与飞轮',
     [P('· 门禁：一套卡必须覆盖同一情境的 名词 ≥6 / 动词 ≥3 / 功能词 ≥2。', 8.4, False, INK2, after=3),
      P('· 飞轮：优质家长卡 → 官方模板 → 更多家长套用 → 更快产出。', 8.4, False, INK2)],
     accent=VIOLET, title_size=10.2, body_size=8.4, pad=0.16, anchor=MSO_ANCHOR.MIDDLE)
notes(s, '老师担心“家长能力参差不齐”，我们的答案是三层：入口用模板收窄（只能选不能设计），中间用审核把关（100 分制），'
         '出口用采购激励（好作品有稿酬、有署名、有分成）。这样家长不是负担，而是内容供给。')

# ================================================================
# P32 迭代路线
# ================================================================
s = slide()
header(s, '07 共创生态 / 迭代路线', '从 v1.1 到 v2.0：每一步都有可验收的指标', VIOLET)
rect(s, 0.95, 1.62, 11.4, 0.04, fill=LINE)
road = [
    ('v1.1', '2 周', '语法卡层', ['234 张语法卡（V1–V5）', '颜色槽位句条', '卡片模板库 v1', '验收：句长 ≥3 词，SUS ≥80', '最小集：先上 60 张', '风险：语法编写人力不足'], BLUE),
    ('v1.2', '4 周', '跟读 MVP', ['录音 + 端侧四维评分', '即时反馈与降级规则', '家长端趋势图', '验收：跟读尝试率 ≥50%', '依赖：麦克风权限与降噪', '风险：儿童抗拒录音'], TEAL),
    ('v1.3', '6 周', '共创与 AIGC', ['AIGC 生图（5 道锁）', '投稿 / 审核后台', '卡包市场内测', '验收：单套制卡 ≤10 分钟', '依赖：审核人力 2 人', '风险：生成风格漂移'], AMBER),
    ('v2.0', '10 周', '科研版', ['匿名化科研导出', '多模态评估报告', '机构端 IEP 对接', '验收：2 家机构试点，MLU +0.5', '依赖：伦理审查通过', '风险：审批周期不可控'], VIOLET),
]
for i, (v, wk, t, items, c) in enumerate(road):
    x = 0.75 + i * 2.99
    rect(s, x, 1.46, 0.22, 0.22, fill=c, shape=MSO_SHAPE.OVAL)
    rect(s, x + 0.10, 1.57, 0.02, 0.18, fill=c)
    text(s, x, 1.18, 2.6, 0.26, [P(f'{v} · {wk}', 9.2, True, c)])
    rect(s, x, 1.90, 2.80, 3.30, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.06)
    rect(s, x, 1.90, 2.80, 0.08, fill=c)
    text(s, x + 0.18, 2.06, 2.45, 0.30, [P(t, 11.4, True, INK)])
    text(s, x + 0.18, 2.44, 2.48, 2.62, [P('· ' + it, 8.8, False, INK2, after=7, spacing=1.10) for it in items])
band(s, 5.48, '排期原则', '先把句法与卡片做实（v1.1），再上跟读（v1.2），最后才做共创与 AIGC（v1.3）——避免内容没准备好时放大劣质供给。', VIOLET, h=0.64)

# ================================================================
# P33 分工
# ================================================================
s = slide()
header(s, '07 共创生态 / 团队分工', '七人分工：新增汉语语言顾问与 AIGC 运营两个角色', VIOLET)
data = [
    ['角色', '核心职责', '关键交付物'],
    ['产品经理 / 临床文献研究员', '项目推进、11 篇文献研读、需求规格与竞品分析', 'PRD、证据矩阵、竞品报告'],
    ['UI/UX 无障碍设计师', '低感官界面、卡片视觉语法、模板与色标规范', '高保真原型、卡片规范 v1'],
    ['前端全栈开发', 'Web + 小程序双端、句条状态机、跟读录音与评分', '双端源码、跟读模块 MVP'],
    ['数据与算法工程师', '情境推荐、语法槽位推荐、日志与图表', '推荐引擎、数据看板'],
    ['★ 汉语语言学 / 语料顾问', 'V1–V5 分级、量词与虚词校验、拼音与声调规范', '语法卡表、句式模板库'],
    ['临床特教顾问 / 质检', 'PECS 阶段逻辑、SUS/QUEST 实测、跟读红线把关', '可用性报告、训练手册'],
    ['★ AIGC 素材与共创运营', '模板风格库、prompt 体系、投稿审核与采购激励', '模板包、审核后台、采购细则'],
]
table(s, 0.75, 1.50, 11.83, 5.30, data, [3.45, 5.35, 3.03], body_font=9.0, head_font=9.4, first_bold=True,
      cell_fills={(5, 0): VIOLET_S, (7, 0): VIOLET_S})

# ================================================================
# P34 风险
# ================================================================
s = slide()
header(s, '07 共创生态 / 风险控制', '五条风险与预案：把“新功能”的副作用提前想清楚', VIOLET)
risks = [
    ('听觉超敏引发抗拒', '部分儿童对电子发音高度敏感，可能烦躁或摔设备。', '默认 0.85x 柔和童声；家长可调；支持家长真人录音替换。', TEAL),
    ('沉迷屏幕、脱离人际交换', '屏幕被误当娱乐，忽略 PECS 的“人对人交换”。', '必须递设备/指成人后再给实物；儿童模式禁用无关动画。', AMBER),
    ('换机或清缓存导致数据丢失', '家长辛苦做的卡与日志丢失。', '卡包 JSON 一键导出导入；本地加密备份提醒。', BLUE),
    ('跟读挫败与羞耻感', '连续失败让孩子把“开口”与“失败”绑定。', '三次未成自动降级/退出；只做正向反馈；不显示分数大字。', ROSE),
    ('录音隐私与 AIGC 版权', '儿童语音属敏感个人信息；生成图可能侵权。', '本地加密、二次知情同意、可撤回；AIGC 审核 + 来源标注 + 禁用未授权 IP。', VIOLET),
]
for i, (t, r, p, c) in enumerate(risks):
    y = 1.46 + i * 1.04
    rect(s, 0.75, y, 11.83, 0.92, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
    rect(s, 0.75, y, 0.06, 0.92, fill=c)
    text(s, 0.95, y + 0.10, 2.55, 0.72, [P(t, 9.4, True, INK)], anchor=MSO_ANCHOR.MIDDLE)
    text(s, 3.60, y + 0.08, 3.55, 0.76, [P('表现：' + r, 8.4, False, INK2, spacing=1.05)], anchor=MSO_ANCHOR.MIDDLE)
    text(s, 7.35, y + 0.08, 5.10, 0.76, [P('预案：' + p, 8.4, False, c, spacing=1.05)], anchor=MSO_ANCHOR.MIDDLE)

# ================================================================
# P35 成果与价值
# ================================================================
s = slide()
header(s, '成果与价值', '已有成果 + 本轮新增：从“可用”走向“可验证”', VIOLET)
card(s, 0.75, 1.52, 5.80, 3.92, '已有成果',
     [P('【软著】《面向孤独症儿童的智能电子图片交换辅助沟通系统软件 V1.0》，60 页源程序 + 技术交底书。', 9.6, False, INK2, after=9),
      P('【可用性】8 组家庭 + 3 位特教，4 周实测：SUS 86.4（Grade A）；QUEST 4.72/5。', 9.6, False, INK2, after=9),
      P('【效率】沟通潜伏期 52.4s → 14.2s（−72.9%）；新卡制作 2.8 天 → 45s。', 9.6, False, INK2, after=9),
      P('【行为】卡片丢失 6.3 次/4 周 → 0；自发口语模仿率 12.5% → 46.8%。', 8.8, False, INK2)],
     accent=BLUE, title_size=12, body_size=8.8)
card(s, 6.78, 1.52, 5.80, 3.92, '本轮新增（对应三条意见）',
     [P('① 汉语语法卡片体系 V1–V5（234 张规划 + 色彩槽位 + 成套配比规范）。', 9.6, False, INK2, after=9),
      P('② “请跟着我说”跟读模块（七步流程 + 四维评分 + 结构化日志）。', 9.6, False, INK2, after=9),
      P('③ 卡片模板 × AIGC 风格锁 × 家长共创采购机制（100 分审核表）。', 9.6, False, INK2, after=9),
      P('④ 11 篇循证证据矩阵，含中国大陆 37 项 RCT 的 meta 分析。', 8.8, False, INK2)],
     accent=ROSE, title_size=12, body_size=8.8)
kpis = [('37 项', '中国大陆 PECS RCT'), ('SMD 0.95', '交流总体效应'), ('86.4', 'SUS 评分 Grade A'), ('234 张', '语法卡规划总量')]
for i, (n, l) in enumerate(kpis):
    x = 0.75 + i * 2.99
    rect(s, x, 5.62, 2.80, 0.86, fill=WHITE, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
    text(s, x + 0.16, 5.68, 2.5, 0.38, [P(n, 15, True, VIOLET)])
    text(s, x + 0.16, 6.06, 2.5, 0.28, [P(l, 8.0, False, INK3)])

# ================================================================
# P36 封底
# ================================================================
s = slide(INK)
rect(s, 0, 0, 0.30, H, fill=BLUE)
text(s, 1.05, 2.28, 10.6, 0.9, [P('让每一个星星的孩子，\n都能用自己的节奏发声。', 31, True, WHITE, spacing=1.15)])
text(s, 1.05, 4.10, 10.0, 0.7, [P('声动星河 · e-PECS 项目组   ｜   指导教师意见修订版 V4.0', 12.5, True, RGBColor(0x9E, 0xC5, 0xE8))])
text(s, 1.05, 4.72, 10.0, 0.5, [P('从“能表达”到“愿意开口”：语法卡 · 跟读 · 共创', 11, False, RGBColor(0xA9, 0xBC, 0xCE))])
text(s, 1.05, 5.62, 10.0, 0.5, [P('敬请各位老师、评委批评指正', 12, True, WHITE)])
notes(s, '收尾一句话：我们不是把 PECS 搬到屏幕上，而是把汉语的句子、汉语的发音、汉语家庭的制卡能力，一起装进了这个系统。')

# 页脚（封面与封底除外）
total = len(prs.slides)
for idx, sl in enumerate(prs.slides, start=1):
    if idx in (1, total):
        continue
    footer(sl, idx, total)

out = '电子PECS项目汇报_V4_教师意见修订版.pptx'
cp = prs.core_properties
cp.title = '电子PECS项目汇报 V4（指导教师意见修订版）'
cp.subject = '汉语语法卡片体系 · 请跟着我说跟读迁移 · 家长共创制卡生态'
cp.author = '声动星河 · e-PECS 项目组'
cp.keywords = '孤独症;AAC;PECS;汉语语法;跟读;AIGC;家长共创'
cp.comments = '依据指导教师三条意见修订：语法卡 V1–V5、跟读模块与数据模型、模板与有奖采购机制。'
prs.save(out)
print('saved', out, 'slides =', total)
