import urllib.request
import json

# Test clear endpoint
try:
    req = urllib.request.Request('http://localhost:5000/graph/clear', method='POST', 
        data=b'{}', 
        headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req) as r:
        data = json.load(r)
        print('clear response nodes:', len(data['graph']['nodes']), 'edges:', len(data['graph']['edges']))
except Exception as e:
    print('ERROR clear:', type(e).__name__, e)

# Test replace endpoint
try:
    req = urllib.request.Request('http://localhost:5000/graph', method='POST', 
        data=b'{"graph": {"nodes": [], "edges": [], "inputNodeId": "", "outputNodeId": ""}}', 
        headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req) as r:
        data = json.load(r)
        print('replace response nodes:', len(data['graph']['nodes']), 'edges:', len(data['graph']['edges']))
except Exception as e:
    print('ERROR replace:', type(e).__name__, e)
