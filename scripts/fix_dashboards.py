import urllib.request
import json
import base64

auth = 'admin:faraz@123'
headers = {
    'Authorization': 'Basic ' + base64.b64encode(auth.encode()).decode(),
    'Content-Type': 'application/json'
}

# 1. Fix Named Processes Dashboard (adb7qlr)
req = urllib.request.Request('http://44.223.85.57:3000/api/dashboards/uid/adb7qlr', headers=headers)
dash_data = json.loads(urllib.request.urlopen(req).read())

# Replace ${DS_PROMETHEUS} with Prometheus UID
dash_str = json.dumps(dash_data['dashboard'])
dash_str = dash_str.replace('${DS_PROMETHEUS}', 'bg392zt74j4zkb')
fixed_dash = json.loads(dash_str)
fixed_dash['id'] = dash_data['dashboard']['id']

payload = json.dumps({'dashboard': fixed_dash, 'overwrite': True}).encode('utf-8')
save_req = urllib.request.Request('http://44.223.85.57:3000/api/dashboards/db', data=payload, headers=headers, method='POST')
res = urllib.request.urlopen(save_req).read()
print('Named processes (adb7qlr) updated:', res.decode('utf-8'))

# 2. Also check if there is ads5zn2 or adz4glk
for uid in ['ads5zn2', 'adz4glk']:
    try:
        r = urllib.request.Request(f'http://44.223.85.57:3000/api/dashboards/uid/{uid}', headers=headers)
        d = json.loads(urllib.request.urlopen(r).read())
        d_str = json.dumps(d['dashboard']).replace('${DS_PROMETHEUS}', 'bg392zt74j4zkb')
        f_dash = json.loads(d_str)
        f_dash['id'] = d['dashboard']['id']
        p = json.dumps({'dashboard': f_dash, 'overwrite': True}).encode('utf-8')
        s = urllib.request.Request('http://44.223.85.57:3000/api/dashboards/db', data=p, headers=headers, method='POST')
        urllib.request.urlopen(s)
        print(f'Dashboard {uid} updated!')
    except Exception as e:
        print(f'Dashboard {uid} skip: {e}')
