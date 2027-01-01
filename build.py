# 合併成單一離線檔
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('index.html').read()
h=h.replace('<link rel="stylesheet" href="ui.css">','<style>\n'+open('ui.css').read()+'</style>')
for f in('images.js','data.js','app.js'):h=h.replace(f'<script src="{f}"></script>','<script>\n'+open(f).read()+'</script>')
assert 'src="' not in h.split('<script>')[0]
open('連連看著色畫教案生成器_離線版.html','w').write(h)
