import re, subprocess
def git(*a, **k): return subprocess.run(['git', *a], check=True, capture_output=True, **k).stdout
local = rb'file:C:/Users/CabeloFr/UnityLocalPackages/com.unity.pipeline-0.8.0-exp.1.tgz'
for path in ['Packages/manifest.json', 'Packages/packages-lock.json']:
    s = git('show', 'HEAD:' + path).replace(local, b'0.8.0-exp.1')
    s = re.sub(rb'"source": "local-tarball",(\r?\n)', lambda m: b'"source": "registry",' + m.group(1), s)
    if path.endswith('lock.json'):
        s = re.sub(rb'("com\.unity\.pipeline": \{.*?"com\.unity\.[^}]*\})(\r?\n    \})', lambda m: m.group(1) + b',' + m.group(2).split(b'    ')[0] + b'      "url": "https://packages.unity.com"' + m.group(2), s, count=1, flags=re.S)
    blob = git('hash-object', '-w', '--stdin', input=s).decode().strip()
    git('update-index', '--cacheinfo', '100644,' + blob + ',' + path)
