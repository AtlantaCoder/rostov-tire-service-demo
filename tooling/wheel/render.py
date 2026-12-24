import os,ctypes as C,math,io,base64,time
from PIL import Image,ImageFont,ImageDraw
from pathlib import Path
w=Path(__file__).parent;p=w.parent.parent/'public/assets'
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
im=Image.new('L',(2048,80),0);d=ImageDraw.Draw(im)
for t,x,y,size,gray in [('T O R Q U E',1024,36,55,248),('2 2 5  /  4 5   R 1 8',231,40,34,205),('S P E C    1 8',1538,34,34,225),('T O U R I N G',670,40,20,180),('R A D I A L',1836,42,19,175)]:
 d.text((x,y),t,anchor='mm',font=ImageFont.truetype(font,size),fill=gray)
for x in [55,411,790,1260,1410,1670,1944]:
 for j in range(3):d.polygon([(x+7*j,52),(x+3+7*j,52),(x+9+7*j,29),(x+6+7*j,29)],fill=126)
im=im.convert('RGBA');im.convert('RGB').save(p/'wheel-markings.png',optimize=True)
raw=im.tobytes()
os.environ['EGL_PLATFORM']='surfaceless'
E=C.CDLL('libEGL.so.1');G=C.CDLL('libGLESv2.so.2');V=C.c_void_p;I=C.c_int;U=C.c_uint;F=C.c_float;B=C.c_ubyte;S=C.c_char_p
def ef(n,r,*a):
 f=getattr(E,'egl'+n);f.restype=r;f.argtypes=a;return f
def gf(n,r,*a):
 f=getattr(G,'gl'+n);f.restype=r;f.argtypes=a;return f
def il(*args):return (I*len(args))(*args)
disp=ef('GetDisplay',V,V)(0);assert disp and ef('Initialize',U,V,V,V)(disp,None,None);assert ef('BindAPI',U,U)(0x30a0)
config=V();count=I()
assert ef('ChooseConfig',U,V,V,V,I,V)(disp,il(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3025,16,0x3038),C.byref(config),1,C.byref(count)) and count.value>0
sz=1050
surf=ef('CreatePbufferSurface',V,V,V,V)(disp,config,il(0x3057,sz,0x3056,sz,0x3038));ctx=ef('CreateContext',V,V,V,V,V)(disp,config,0,il(0x3098,2,0x3038));assert ef('MakeCurrent',U,V,V,V,V)(disp,surf,surf,ctx)
def shader(n,t):
 data=w.joinpath(n).read_bytes();src=S(data);s=gf('CreateShader',U,U)(t)
 gf('ShaderSource',None,U,I,V,V)(s,1,C.byref(src),None);gf('CompileShader',None,U)(s)
 ok=I();gf('GetShaderiv',None,U,U,V)(s,0x8B81,C.byref(ok));msg=C.create_string_buffer(8192);gf('GetShaderInfoLog',None,U,I,V,V)(s,8192,None,msg);assert ok.value,msg.value
 return s
prog=gf('CreateProgram',U)()
for n,t in [('vert.glsl',0x8b31),('frag.glsl',0x8b30)]:gf('AttachShader',None,U,U)(prog,shader(n,t))
gf('LinkProgram',None,U)(prog);ok=I();gf('GetProgramiv',None,U,U,V)(prog,0x8b82,C.byref(ok));assert ok.value
gf('UseProgram',None,U)(prog)
import struct
packed=(p/'wheel-mesh.bin').read_bytes();sig,vc,ic=struct.unpack_from('<4sII',packed);assert sig==b'TQ18' and len(packed)==12+vc*14+ic*2
vertices=packed[12:12+vc*14];indices=packed[12+vc*14:]
for tgt,payload in [(0x8892,vertices),(0x8893,indices)]:
 buf=U();gf('GenBuffers',None,I,V)(1,C.byref(buf));gf('BindBuffer',None,U,U)(tgt,buf.value);gf('BufferData',None,U,C.c_ssize_t,V,U)(tgt,len(payload),S(payload),0x88e4)
for n,s,x,norm in [('ap',3,0,1),('an',3,6,1),('am',1,12,0)]:
 i=gf('GetAttribLocation',I,U,S)(prog,n.encode());gf('EnableVertexAttribArray',None,U)(i);gf('VertexAttribPointer',None,U,I,U,B,I,V)(i,s,0x1402,norm,14,x)
tex=U();gf('GenTextures',None,I,V)(1,C.byref(tex));gf('BindTexture',None,U,U)(0x0de1,tex.value)
for par,val in [(0x2801,0x2601),(0x2800,0x2601),(0x2802,0x812f),(0x2803,0x812f)]:gf('TexParameteri',None,U,U,I)(0x0de1,par,val)
gf('TexImage2D',None,U,I,I,I,I,I,U,U,V)(0x0de1,0,0x1908,2048,80,0,0x1908,0x1401,S(raw))
loc=lambda n:gf('GetUniformLocation',I,U,S)(prog,n.encode())
gf('Uniform1i',None,I,I)(loc('marking'),0);gf('Uniform2f',None,I,F,F)(loc('fit'),.92,.92);angle=loc('angle');gf('Enable',None,U)(0x0b71);gf('DepthFunc',None,U)(0x0203);gf('ClearColor',None,F,F,F,F)(0,0,0,0)
def draw(i,sz):
 gf('Viewport',None,I,I,I,I)(0,0,sz,sz);gf('Uniform2f',None,I,F,F)(angle,-.64+2*math.pi*i/32,.17);gf('Clear',None,U)(0x4000|0x100);gf('DrawElements',None,U,I,U,V)(4,ic,0x1403,None)
 buf=C.create_string_buffer(sz*sz*4);gf('ReadPixels',None,I,I,I,I,U,U,V)(0,0,sz,sz,0x1908,0x1401,buf);assert gf('GetError',U)()==0
 return Image.frombytes('RGBA',(sz,sz),buf.raw).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
def encode(im,quality=87):
 b=io.BytesIO();im.save(b,'WEBP',quality=quality,method=4);return b.getvalue()
im=draw(0,1050).resize((900,900),Image.Resampling.LANCZOS)
p.joinpath('wheel-poster.webp').write_bytes(encode(im,91))
# Legacy svg disabled
# p.joinpath('wheel-poster.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 900 900"><title>ВЕКТОР: литые спицы, вентилируемые тормоза и направленный протектор</title><image width="900" height="900" xlink:href="data:image/webp;base64,'+base64.b64encode(encode(im,91)).decode()+'"/></svg>')
gf('Uniform1f',None,I,F)(loc('explosion'),1.0);gf('Uniform2f',None,I,F,F)(loc('fit'),.58,.58)
p.joinpath('wheel-exploded.webp').write_bytes(encode(draw(-2,900),88))
gf('Uniform1f',None,I,F)(loc('explosion'),0.0);gf('Uniform2f',None,I,F,F)(loc('fit'),.92,.92)
for i,name in [(3,'rim'),(8,'tread'),(14,'brake')]:
 frame=draw(i,800); frame=frame.crop((100,135,730,565)).resize((630,430),Image.Resampling.LANCZOS)
 bg=Image.new('RGBA',frame.size,(35,37,35,255));bg.alpha_composite(frame);bg.convert('RGB').save(p/(name+'.webp'),quality=85)
small=im.resize((620,620),Image.Resampling.LANCZOS);bg=Image.new('RGBA',small.size,(22,24,31,255));bg.alpha_composite(small);bg.convert('RGB').save(p/'wheel-og.jpg',quality=89)
print('SHADERS LINKED; first frame',p/'wheel-poster.webp',flush=True)
atlas=Image.new('RGBA',(480*8,480*4))
for i in range(32):
 f=draw(i,640).resize((480,480),Image.Resampling.LANCZOS);atlas.paste(f,(480*(i%8),480*(i//8)))
p.joinpath('wheel-turntable.webp').write_bytes(encode(atlas,83))
print('PACKED GEOMETRY',vc,'vertices,',ic//3,'tris','POSTER',im.size,im.getbbox(),'SPRITE',atlas.size,(p/'wheel-turntable.webp').stat().st_size,flush=True)
