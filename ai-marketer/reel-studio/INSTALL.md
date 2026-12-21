# Reel-Studio installieren (einmalig, ca. 5 Minuten)

Du brauchst: **ffmpeg** (schneidet & rendert) und **faster-whisper** (Transkription, läuft lokal).

## Mac
```bash
brew install ffmpeg python
pip3 install faster-whisper
```
(Homebrew fehlt? → https://brew.sh – eine Zeile ins Terminal kopieren.)

## Windows
```powershell
winget install Gyan.FFmpeg Python.Python.3.12
pip install faster-whisper
```

## Test
```bash
ffmpeg -version
python3 -c "import faster_whisper; print('ok')"
```
Beim ersten Transkribieren lädt faster-whisper das Sprachmodell (~500 MB für `small`) einmalig herunter.

## Schriften für Untertitel (optional)
Die Stile nutzen Montserrat ExtraBold (`clean`), Anton (`bold`) und Inter (`minimal`) – kostenlos bei Google Fonts.
Nicht installiert? Dann nimmt ffmpeg automatisch eine Ersatzschrift.
