# Prépare les images légères des maquettes à partir de public/images
from PIL import Image, ImageDraw, ImageFilter, ImageChops
P = '../../public/images/'
def save(im, n, w, q=84):
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f'img/{n}.webp', quality=q, method=6)
def trim(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
for n in ['clavier', 'disque-dur', 'ecran', 'portable', 'routeur', 'souris', 'telephone']:
    save(trim(Image.open(P + f'bac/{n}.webp').convert('RGBA')), n, 440)
save(trim(Image.open(P + 'objets/dechiquete.webp').convert('RGBA')), 'metaux', 440)
m = Image.open(P + 'objets/matieres.webp').convert('RGBA')
polys = {
    'cuivre': [(84,205),(92,165),(130,112),(200,78),(285,61),(330,66),(364,98),(378,150),(368,190),(335,232),(270,262),(200,276),(140,268),(100,248)],
    'circuits': [(262,234),(415,167),(505,180),(522,212),(532,236),(548,300),(440,371),(270,332),(242,280)],
    'aluminium': [(497,163),(641,122),(690,190),(765,318),(788,360),(823,383),(822,398),(690,464),(655,462),(640,420),(560,270)],
}
for n, p in polys.items():
    k = Image.new('L', m.size, 0); ImageDraw.Draw(k).polygon(p, fill=255); k = k.filter(ImageFilter.GaussianBlur(1.2))
    c = m.copy(); c.putalpha(ImageChops.multiply(k, m.getchannel('A'))); 
    if n == 'cuivre':  # ne garder que les pixels cuivrés
        r, g, b, a = c.split(); o = ImageChops.subtract(r, g).point(lambda v: 255 if v > 14 else 0).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1)); c.putalpha(ImageChops.multiply(a, o))
    save(trim(c), n, 440)
save(Image.open(P + 'objets/camionnette-logo.webp').convert('RGBA'), 'camion', 1200, 88)

# Porte coulissante : découpée de la photo, et le flanc derrière elle refait à partir de la colonne voisine
v = Image.open(P + 'objets/camionnette-logo.webp').convert('RGBA').resize((1200, 497)); box = (757, 37, 1066, 412)
v.crop(box).save('img/porte.webp', quality=90); b = v.copy()
col = v.crop((1067, 37, 1069, 412)).resize((309, 375)).filter(ImageFilter.GaussianBlur(1)); b.paste(col.convert('RGB'), box[:2]); b.save('img/camion-base.webp', quality=88)
