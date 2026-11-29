# Monta as páginas da landing com os ornamentos do sprite do site.
# Rodar da raiz do repo: python docs/landing/build.py
#   template.html -> landing-pharloom.html (a landing de verdade, em ordem)
#   opcoes.html   -> opcoes-pharloom.html  (a página de comparação das propostas)
import os
import re

AQUI = os.path.dirname(os.path.abspath(__file__))
SPRITE = os.path.join(AQUI, '..', '..', 'frontend', 'public', 'ornamentos.svg')

sprite = open(SPRITE, encoding='utf-8').read()
miolo = re.sub(r'^<svg[^>]*>', '', sprite.strip())
miolo = re.sub(r'</svg>\s*$', '', miolo)
for origem, destino in [('template.html', 'landing-pharloom.html'), ('opcoes.html', 'opcoes-pharloom.html')]:
    pagina = open(os.path.join(AQUI, origem), encoding='utf-8').read().replace('{{SPRITE}}', miolo)
    saida = os.path.join(AQUI, destino)
    open(saida, 'w', encoding='utf-8').write(pagina)
    print(saida, len(pagina))
