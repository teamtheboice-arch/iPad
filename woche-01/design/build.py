import sys, importlib
import lib
mods = sys.argv[1:] or ["build_mo"]
for m in mods:
    importlib.import_module(m)
lib.save_registry()
print(len(lib.REGISTRY), "visuals")
