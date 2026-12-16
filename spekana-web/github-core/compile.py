"""Build only the SPEKANA 2.0.0 analysis path. Usage: python compile.py path/to/checkout"""
from pathlib import Path
from subprocess import check_output, run
import os,sys
root=Path(__file__).resolve().parent
source=Path(sys.argv[1]).resolve()
rev='b5b5c861c88e23c2f236c021a2b8b6fbd33a69df'
def git(*args):return check_output(['git','-C',str(source),*args]).decode().strip()
if git('rev-parse','HEAD') != rev: raise SystemExit('Expected the SPEKANA v2.0.0 commit '+rev)
# Always compile committed bytes, even if the checkout has local edits.
def block(file,start,end):
    lines=git('show',rev+':'+file).splitlines()
    return '\n#line %d "%s"\n'%(start,file)+'\n'.join(lines[start-1:end])+'\n'
p='PluginProcessor.cpp'
e='PluginEditor.cpp'
blocks={
  'config':block('PluginProcessor.h',55,59)+block('PluginProcessor.h',92,92),
  'process':block(p,765,821),
  'processor':block(p,712,732)+block(p,832,1258)+'\n}\n', # skip the final DBG string only
  'detail_type':block('PluginEditor.h',30,41),
  'detail':block(e,2765,2925),
  'conversion':block(e,20,22)+block(e,43,76)+block(e,1009,1015)+block(e,1121,1150),
  'pitch':block(e,1002,1003),
  'cc':block(e,1177,1181)+block(e,1215,1215),
}
cpp=(root/'bridge.cpp.in').read_text()
for k,v in blocks.items():
    cpp=cpp.replace('@@'+k+'@@',v+'\n#line 1 "bridge"\n')
assert '@@' not in cpp
target=Path(os.environ.get('T',str(root/'build'))).resolve()
target.mkdir(exist_ok=True)
(target/'engine.cpp').write_text(cpp)
zig=os.environ.get('ZIG','zig')
flags=['-target','wasm32-wasi','-O3','-fno-exceptions','-fno-rtti','-ffp-contract=off']
run([zig,'c++','-std=c++17',*flags,'-c','engine.cpp','-o','core.o'],cwd=target,check=True)
run([zig,'cc','-target','wasm32-wasi','-mexec-model=reactor','-O3','-s','core.o','-o',root/'core.wasm'],cwd=target,check=True)
