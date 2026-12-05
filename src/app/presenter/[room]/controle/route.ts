import { NextResponse, type NextRequest } from "next/server"
import { isRoomCode, normalizeRoomCode } from "@/data/room-code"
import { isLiveConfigured } from "@/data/supabase/admin"
import { openRemoteLink } from "@/data/supabase/remote-link"
import { isHost } from "@/data/supabase/rooms"
import { COOKIE_OPTIONS, hostCookie } from "@/data/supabase/secrets"

// O celular do apresentador lê o QR do painel e cai aqui com o convite curto.
// Se o convite for desta sala e ainda valer, o celular recebe o mesmo cookie
// de apresentador e abre o painel no modo controle (sem som).

export async function GET(request: NextRequest, ctx: { params: Promise<{ room: string }> }) {
  const code = normalizeRoomCode((await ctx.params).room)
  const token = request.nextUrl.searchParams.get("t") ?? ""
  const back = new URL(`/presenter/${code}?controle=1`, request.nextUrl.origin)
  if (!isRoomCode(code) || !isLiveConfigured() || token.length > 400) return NextResponse.redirect(back, 303)
  const secret = openRemoteLink(code, token)
  const ok = !!secret && (await isHost(code, secret))
  const res = NextResponse.redirect(ok ? back : new URL(`/presenter/${code}?controle=1&convite=expirado`, request.nextUrl.origin), 303)
  if (ok) res.cookies.set(hostCookie(code), secret, COOKIE_OPTIONS)
  res.headers.set("Cache-Control", "no-store")
  res.headers.set("Referrer-Policy", "no-referrer")
  return res
}
