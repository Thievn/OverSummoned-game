"""Adds Poppy's card data (cost, mode grades, what the card does in each mode) to data/card-faces.json, from
game-assets/characters/<id>/character.json. The game's cards read it for the grade chips and their pop-ups.
Run: python3 tools/poppy_faces.py"""
import json, glob, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ALIAS = {'raccoonthief': 'sable'}          # Poppy's folder name for Sable Quickpaw
p = os.path.join(ROOT, 'data', 'card-faces.json')
faces = json.load(open(p))
for f in sorted(glob.glob(os.path.join(ROOT, 'game-assets', 'characters', '*', 'character.json'))):
    c = json.load(open(f)); hid = ALIAS.get(c['id'], c['id']); a = c['abilities']; s = a['signature']
    e = faces.setdefault(hid, {})
    e.setdefault('name', s['name']); e.setdefault('kind', s.get('type'))
    e['cost'] = c['energy_cost']
    e['grades'] = c['mode_ratings']
    e['modes'] = {'duel': s['duel'], 'raid': s['raid'], 'farm': s['farm'],
                  'helper': s['helper']['lane'] + '. ' + s['helper']['l1']}
    if a.get('level7'): e['lv7full'] = {'name': a['level7']['name'], 'type': a['level7'].get('type'), 'text': a['level7']['text']}
    if a.get('awakened'): e['awk'] = {'name': a['awakened']['name'], 'text': a['awakened']['text']}
json.dump(faces, open(p, 'w'), indent=1, ensure_ascii=False)
print(len(faces), 'cards')
