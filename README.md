# Waifu Census

Use Node 24. Double-click Start.cmd or run node server.mjs and visit http://127.0.0.1:4173. Test with separate new tabs (do not duplicate an existing ballot tab). Each tab holds one player session. Keep the host tab open. Reload to resume. Home leaves the seat behind, so submit first. Rooms disappear on restart or after 24 hours without requests.

For a trusted home network run in PowerShell:

    $env:HOST='0.0.0.0'
    node server.mjs

Share http://YOUR-LAN-IP:4173 and the room code. Use a private network only. This is plain HTTP, with no account controls or rate limits. Do not expose to the public internet. Static hosting alone cannot run server.mjs.

Expand the character count to paste names, one per line. Edits apply to this room. The bundled Genshin list is partial. The home screen tries to refresh after 24 hours since last success using https://github.com/theBowja/genshin-db English character JSON (gender Female). Successful additions stay in browser local storage. Refresh can take a while. The source may include upcoming characters or variants. Review before starting. Failed requests preserve the previous list. Open rooms are frozen.

Each ballot is a set of four independent tags. Great Debate counts differing tags over all player pairs. Quaternity requires all four on one ballot. Collective Quaternity appears when the group covers all four without any individual doing so. Expand a result for the full breakdown.
