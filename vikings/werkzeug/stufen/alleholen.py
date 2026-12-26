# Links aus den Tripo-Antworten dieser Sitzung nehmen (nicht ausgeben) und alle neuen Modelle holen
import re,subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
t=open('/root/.claude/projects/-home-user-Unleashed-Kingdom/700d6c61-93ac-5108-951a-503ed6c40af2.jsonl').read().replace('\\"','"').replace('\\"','"')
U={}
for m in re.finditer(r'"download_url":"(https://[^"\\]+)".{0,200}?"file_name":"([a-z0-9-]+)\.glb"',t): U[m[2].replace('-stufe','-s')]=m[1].replace('\\u0026','&')
neu=[n for n in U if re.search(r'-s(1|4|7|10)(-2)?$|^teil-',n) and not os.path.exists(f'stufen/neu/{n}.glb')]
with ThreadPoolExecutor(3) as p: r=list(p.map(lambda n:(n,subprocess.run(['./hol.sh',n,U[n]],capture_output=True,text=True)),neu))
for n,x in r: print(n,x.returncode,x.stdout.strip()[-60:] if x.returncode else 'ok')
