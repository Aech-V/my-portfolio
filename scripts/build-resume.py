"""Render the supplied résumé without dropping content (requires ReportLab)."""
from pathlib import Path
import re
from html import escape
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, HRFlowable

root = Path(__file__).resolve().parents[1]
source = (root / 'docs/resume-source.md').read_text(encoding='utf-8-sig')
destination = root / 'output/pdf/odekunbi-victor-resume.pdf'
destination.parent.mkdir(parents=True, exist_ok=True)
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='ResumeBody', fontName='Helvetica', fontSize=9, leading=11.5, spaceAfter=2, textColor=colors.HexColor('#243247')))
styles.add(ParagraphStyle(name='ResumeBullet', parent=styles['ResumeBody'], leftIndent=11, firstLineIndent=-8, spaceAfter=2))
styles.add(ParagraphStyle(name='ResumeName', fontName='Helvetica-Bold', fontSize=24, leading=28, spaceAfter=7, textColor=colors.HexColor('#133E65')))
styles.add(ParagraphStyle(name='ResumeSection', fontName='Helvetica-Bold', fontSize=10.5, leading=14, spaceBefore=10, spaceAfter=5, keepWithNext=True, textColor=colors.HexColor('#133E65')))
styles.add(ParagraphStyle(name='ResumeTitle', fontName='Helvetica-Bold', fontSize=10, leading=13, spaceBefore=6, spaceAfter=3, keepWithNext=True, textColor=colors.HexColor('#152539')))
styles.add(ParagraphStyle(name='ResumeMeta', parent=styles['ResumeBody'], keepWithNext=True))

def markup(text):
    text = text.replace('—', '-').replace('–', '-').replace('’', "'")
    text = escape(text)
    text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
    text = re.sub(r'(?<![\w/])(github\.com/[\w./-]+|my-portfolio-eta-khaki-85\.vercel\.app)', lambda m: '<a href="https://' + m[0] + '" color="#185A88">' + m[0] + '</a>', text)
    return text

story = []
blocks = re.split(r'\n\s*\n', source.strip())
# A heading may share a Markdown block with its organization/date lines.
blocks = [part for block in blocks for part in ([block.split('\n', 1)[0], block.split('\n', 1)[1]] if block.startswith('#') and '\n' in block else [block])]
heading_context = False
for block in blocks:
    lines = block.splitlines()
    if block.startswith('# '): story.append(Paragraph(markup(block[2:]), styles['ResumeName']))
    elif block.startswith('## '):
        heading_context = False
        story.append(Paragraph(markup(block[3:]), styles['ResumeSection']))
        story.append(HRFlowable(width='100%', thickness=.5, color=colors.HexColor('#CBD7E3'), spaceAfter=5))
    elif block.startswith('### '):
        heading_context = True
        story.append(Paragraph(markup(block[4:]), styles['ResumeTitle']))
    elif block.startswith('- '):
        heading_context = False
        for line in lines: story.append(Paragraph('&#8226; ' + markup(line[2:]), styles['ResumeBullet']))
    else:
        metadata = heading_context and (block.startswith('**') or block.startswith('GitHub:'))
        story.append(Paragraph('<br/>'.join(markup(line.strip()) for line in lines), styles['ResumeMeta' if metadata else 'ResumeBody']))
        if not metadata: heading_context = False

def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(colors.HexColor('#607086'))
    canvas.drawString(40, 24, 'Odekunbi Victor | Software Engineer')
    canvas.drawRightString(doc.pagesize[0] - 40, 24, str(doc.page))
    canvas.restoreState()

SimpleDocTemplate(str(destination), pagesize=(595.28, 841.89), leftMargin=40, rightMargin=40, topMargin=36, bottomMargin=44, title='Odekunbi Victor - Resume', author='Odekunbi Victor').build(story, onFirstPage=footer, onLaterPages=footer)
print(destination)
