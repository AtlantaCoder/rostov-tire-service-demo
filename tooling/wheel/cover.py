from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
p=Path(__file__).resolve().parents[2]/'public'/'assets'; im=Image.new('RGB',(1200,630),(23,25,22));d=ImageDraw.Draw(im);f='/usr/share/fonts/truetype/artifacts/oswald/Oswald_700Bold.ttf';m='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
d.text((48,38),'TORQUE / SERVICE',font=ImageFont.truetype(f,34),fill=(251,245,232))
d.text((45,150),'ТОЧКА',font=ImageFont.truetype(f,110),fill='#f2f1e9');d.text((45,273),'КОНТАКТА.',font=ImageFont.truetype(f,110),fill='#f2f1e9')
d.rectangle((48,458,362,496),fill='#ff7137');d.text((60,466),'КОЛЁСНАЯ МАСТЕРСКАЯ',font=ImageFont.truetype(m,18),fill='#171916')
d.line((50,566,1154,566),fill='#63675a',width=1);d.text((50,581),'РОСТОВ-НА-ДОНУ  /  ДЕМОНСТРАЦИЯ',font=ImageFont.truetype(m,17),fill='#ced2c6')
f=Image.open(p/'wheel-poster.webp').convert('RGBA').resize((580,580),Image.Resampling.LANCZOS);im.paste(f,(609,-3),f);im.save(p/'wheel-og.jpg',quality=91)
