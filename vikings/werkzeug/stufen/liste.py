# alle Aufträge dieser Sitzung: Schlüssel → Text, Aufgabe, Modell
import json,re
P={};T={};M={}
def geh(o):
    if isinstance(o,dict):
        i=o.get('input')
        if isinstance(i,dict) and 'prompt_text' in i and str(i.get('idempotency_key','')).startswith('vikings-'): P[i['idempotency_key']]=i['prompt_text']
        for v in o.values(): geh(v)
    elif isinstance(o,list):
        for v in o: geh(v)
    elif isinstance(o,str) and 'task_id' in o:
        try: j=json.loads(o)
        except Exception: return
        t=j.get('task') if isinstance(j,dict) else None
        for t in ([t] if t else [])+(j.get('tasks') or [] if isinstance(j,dict) else []):
            if t.get('task_type')!='text_to_model': continue
            if j.get('idempotency_key'): T[j['idempotency_key']]=t['task_id']
            if t.get('model_ids'): M[t['task_id']]=t['model_ids'][0]
for l in open('/root/.claude/projects/-home-user-Unleashed-Kingdom/700d6c61-93ac-5108-951a-503ed6c40af2.jsonl'):
    try: geh(json.loads(l))
    except json.JSONDecodeError: pass
R={k:dict(text=P[k],aufgabe=T.get(k),modell=M.get(T.get(k))) for k in P}
json.dump(R,open('/tmp/claude-0/s/211455397968/scratchpad/auftraege.json','w'),indent=1,ensure_ascii=False)
for k,v in R.items(): print(k,v['aufgabe'],v['modell'])
