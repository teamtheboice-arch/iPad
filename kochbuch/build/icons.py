"""Baut site/icons.js aus @phosphor-icons/core (MIT). Aufruf: icons.py <assets-ordner>"""
import re,sys
B='books cooking-pot shopping-cart calendar-dots plus magnifying-glass heart camera article shuffle check x trash pencil-simple clock users battery-low battery-medium battery-high play pause caret-left caret-right storefront arrow-clockwise copy globe carrot cow bread grains jar pepper cookie snowflake wine basket gear minus timer device-mobile download-simple upload-simple fork-knife warning image house arrow-square-out drop star barbell leaf qr-code share-network microphone trophy flame users-three chart-bar link link-break images package arrow-counter-clockwise check-square sort-ascending sparkle stop medal scales egg'.split()
F='star users-three heart check-circle books cooking-pot shopping-cart calendar-dots'.split()
g=lambda w,n:''.join(re.findall(r'<path[^>]*>',open(f'{sys.argv[1]}/{w}/{n}-{w}.svg').read()))
o=['// Phosphor Icons (MIT), erzeugt mit build/icons.py','const ICONS = {']
o+=[f"  '{n}': '{g('bold',n)}'," for n in B]+[f"  '{n}.voll': '{g('fill',n)}'," for n in F]+['};']
open('site/icons.js','w').write('\n'.join(o)+'\n')
