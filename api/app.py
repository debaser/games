# Baraja española · salas en tiempo real (en memoria). El servidor reparte y guarda las manos: cada móvil solo ve la suya.
import asyncio, json, secrets, time
from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()
R = secrets.SystemRandom()
rooms = {}
ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ"
MAXP = 4


class P:
    def __init__(s, tok, name):
        s.tok, s.name, s.ws = tok, name, None
        s.hand, s.shown, s.pending = [], False, None
        s.last = time.time()


class Room:
    def __init__(s, code):
        s.code, s.ps, s.host = code, [], None
        s.phase, s.mano, s.next_mano = "lobby", None, None
        s.deck, s.disc, s.queue, s.ptr, s.note = [], [], [], 0, ""
        s.born = s.last = time.time()

    def eff(s):
        h = s.get(s.host)
        if h and h.ws: return s.host
        return next((q.tok for q in s.ps if q.ws), s.host)

    def get(s, tok):
        return next((p for p in s.ps if p.tok == tok), None)

    # ---- reparto
    def deal(s):
        s.deck = list(range(40)); R.shuffle(s.deck); s.disc = []
        toks = [p.tok for p in s.ps]
        s.mano = s.next_mano if s.next_mano in toks else toks[0]
        s.next_mano = toks[(toks.index(s.mano) + 1) % len(toks)]
        for p in s.ps:
            p.hand = [s.deck.pop() for _ in range(4)]; p.shown = False; p.pending = None
        s.phase, s.note = "hand", ""

    def draw(s):
        if not s.deck:
            s.deck, s.disc = s.disc, []; R.shuffle(s.deck)
        return s.deck.pop() if s.deck else None

    # ---- mus: se descarta en orden desde la mano
    def mus(s):
        toks = [p.tok for p in s.ps]
        i = toks.index(s.mano)
        s.queue = toks[i:] + toks[:i]; s.ptr = 0
        for p in s.ps: p.pending = None
        s.phase, s.note = "discard", ""
        s.advance()

    def advance(s):
        while s.phase == "discard" and s.ptr < len(s.queue):
            p = s.get(s.queue[s.ptr])
            if p is None or p.pending is None: break
            out = [p.hand[i] for i in p.pending]
            for i in p.pending:
                c = s.draw()
                if c is not None: p.hand[i] = c
            s.disc += out; p.shown = False; p.pending = None; s.ptr += 1
        if s.phase == "discard" and s.ptr >= len(s.queue):
            s.phase, s.note = "hand", "Todos han descartado."

    def remove(s, tok):
        p = s.get(tok)
        if not p: return
        if tok in s.queue:
            i = s.queue.index(tok); s.queue.remove(tok)
            if i < s.ptr: s.ptr -= 1
        s.disc += p.hand; s.ps.remove(p)
        toks = [q.tok for q in s.ps]
        if s.host == tok: s.host = next((q.tok for q in s.ps if q.ws), toks[0] if toks else None)
        if s.mano == tok: s.mano = toks[0] if toks else None
        if s.next_mano == tok: s.next_mano = toks[0] if toks else None
        if len(toks) < 2 and s.phase != "lobby": s.phase = "lobby"
        s.advance()

    # ---- estado privado por jugador
    def view(s, p):
        toks = [q.tok for q in s.ps]
        cur = s.queue[s.ptr] if s.phase == "discard" and s.ptr < len(s.queue) else None
        return {
            "t": "st", "room": s.code, "me": toks.index(p.tok), "phase": s.phase, "note": s.note,
            "host": toks.index(s.eff()) if s.eff() in toks else 0,
            "mano": toks.index(s.mano) if s.mano in toks else None,
            "next": toks.index(s.next_mano) if s.next_mano in toks else 0,
            "turn": toks.index(cur) if cur in toks else None,
            "hand": p.hand, "pending": p.pending, "left": len(s.deck),
            "ps": [{"n": q.name, "on": bool(q.ws), "c": len(q.hand),
                    "w": q.pending is not None and s.phase == "discard",
                    "sh": q.hand if q.shown else None} for q in s.ps],
        }

    async def push(s):
        s.last = time.time()
        for p in list(s.ps):
            if p.ws:
                try: await p.ws.send_text(json.dumps(s.view(p)))
                except Exception: p.ws = None


def new_code():
    while True:
        c = "".join(R.choice(ABC) for _ in range(4))
        if c not in rooms: return c


@app.websocket("/ws")
async def ws(w: WebSocket):
    await w.accept()
    room = me = None
    try:
        h = json.loads(await asyncio.wait_for(w.receive_text(), 15))
        name = (str(h.get("name", "")).strip() or "Jugador")[:16]
        tok = str(h.get("tok", ""))[:40] or secrets.token_hex(8)
        code = str(h.get("room", "")).strip().upper()[:6]
        if not code:
            if len(rooms) > 200:
                await w.send_text(json.dumps({"t": "err", "m": "Servidor lleno, inténtalo más tarde."})); return
            code = new_code(); room = rooms[code] = Room(code)
        else:
            room = rooms.get(code)
            if not room:
                await w.send_text(json.dumps({"t": "err", "m": "Esa sala no existe (o ya se cerró)."})); return
        me = room.get(tok)
        if me is None:
            if len(room.ps) >= MAXP:
                await w.send_text(json.dumps({"t": "err", "m": "La sala ya tiene 4 jugadores."})); return
            me = P(tok, name); room.ps.append(me)
            if room.host is None: room.host = tok
            if room.next_mano is None: room.next_mano = tok
        else:
            me.name = name
            if me.ws:
                try: await me.ws.close()
                except Exception: pass
        me.ws = w
        await room.push()
        while True:
            m = json.loads(await w.receive_text()); t = m.get("t")
            if len(room.ps) == 0: break
            toks = [q.tok for q in room.ps]
            host = tok == room.eff()
            changed = True
            if t == "deal" and host and 2 <= len(room.ps) <= MAXP:
                room.deal()
            elif t == "mus" and room.phase == "hand" and (tok == room.mano or host):
                room.mus()
            elif t == "disc" and room.phase == "discard" and me.pending is None:
                ix = sorted({int(i) for i in m.get("i", []) if i in (0, 1, 2, 3)})
                if not ix: continue
                me.pending = ix; room.advance()
            elif t == "skip" and host and room.phase == "discard" and room.ptr < len(room.queue):
                q = room.get(room.queue[room.ptr])
                if q and q.pending is None: q.pending = []; room.advance()
            elif t == "show":
                me.shown = bool(m.get("on")) and bool(me.hand)
            elif t == "next" and host and isinstance(m.get("i"), int) and 0 <= m["i"] < len(toks):
                room.next_mano = toks[m["i"]]
            elif t == "move" and host and room.phase != "discard" and isinstance(m.get("i"), int):
                i, d = m["i"], (1 if m.get("d", 1) > 0 else -1); j = i + d
                if 0 <= i < len(toks) and 0 <= j < len(toks):
                    room.ps[i], room.ps[j] = room.ps[j], room.ps[i]
            elif t == "back" and host and room.phase != "lobby":
                room.phase = "lobby"; room.note = ""
                for q in room.ps: q.hand, q.shown, q.pending = [], False, None
            elif t == "leave":
                room.remove(tok); me.ws = None
                await w.send_text(json.dumps({"t": "bye"}))
                await room.push(); break
            else:
                changed = False
            if changed: await room.push()
    except (WebSocketDisconnect, asyncio.TimeoutError, json.JSONDecodeError, ValueError, TypeError):
        pass
    except Exception:
        pass
    finally:
        if me is not None and me.ws is w:
            me.ws = None
            if room and me in room.ps:
                await room.push()


async def sweep():
    while True:
        await asyncio.sleep(60)
        now = time.time()
        for c, r in list(rooms.items()):
            if (not any(p.ws for p in r.ps) and now - r.last > 1800) or now - r.born > 43200:
                rooms.pop(c, None)


@app.on_event("startup")
async def _up():
    asyncio.create_task(sweep())


@app.get("/health")
def health():
    return {"ok": True, "rooms": len(rooms)}
