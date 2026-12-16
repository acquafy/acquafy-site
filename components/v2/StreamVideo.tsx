"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

// Vídeo protegido contra download: não existe um .mp4 inteiro no site. Cada vídeo fica em public/site/v/<nome>/
// cortado em pedaços de 1 s (HLS fMP4: i.dat + 0.dat, 1.dat…, m.json com o codec e o total; index.m3u8 para o Safari).
// No Chrome/Edge/Firefox os pedaços são baixados por fetch e montados no próprio player (Media Source), então o
// <video> só recebe um endereço blob: (o "Salvar vídeo como" e os capturadores como o IDM não acham um arquivo).
// No Safari do iPhone antigo, sem Media Source, toca a lista HLS nativa. Sem menu de clique direito, sem baixar pelos
// controles, sem picture-in-picture e sem arrastar.
// Os pedaços são .dat e saem como text/plain (next.config.ts): com .bin, o IDM e parecidos abriam um download por pedaço.
// Para gerar os pedaços: ffmpeg -f hls -hls_time 1 -hls_segment_type fmp4 -hls_fmp4_init_filename i.dat
//   -hls_segment_filename "<dir>/%d.dat" (com keyframe a cada 1 s) e o m.json { codec, n }.

type MS = typeof MediaSource;

function attach(v: HTMLVideoElement, base: string) {
  let dead = false;
  let url = "";
  const ctl = new AbortController();
  (async () => {
    const meta: { codec: string; n: number } = await fetch(`${base}/m.json`, { signal: ctl.signal }).then((r) => r.json());
    if (dead) return;
    const mime = `video/mp4; codecs="${meta.codec}"`;
    const W = window as unknown as { ManagedMediaSource?: MS; MediaSource?: MS };
    const Src = W.ManagedMediaSource ?? W.MediaSource;
    if (!Src || !Src.isTypeSupported(mime)) {
      if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = `${base}/index.m3u8`;
      return;
    }
    const ms = new Src();
    if (W.ManagedMediaSource) v.disableRemotePlayback = true; // exigido pelo ManagedMediaSource (Safari)
    url = URL.createObjectURL(ms);
    v.src = url;
    await new Promise((r) => ms.addEventListener("sourceopen", r, { once: true }));
    if (dead) return;
    const sb = ms.addSourceBuffer(mime);
    const add = (buf: ArrayBuffer) => new Promise<void>((ok, bad) => {
      sb.addEventListener("updateend", () => ok(), { once: true });
      sb.addEventListener("error", () => bad(), { once: true });
      sb.appendBuffer(buf);
    });
    const get = (f: string) => fetch(`${base}/${f}`, { signal: ctl.signal }).then((r) => r.arrayBuffer());
    // baixa os pedaços em paralelo e entrega em ordem
    const parts = [get("i.dat"), ...Array.from({ length: meta.n }, (_, i) => get(`${i}.dat`))];
    for (const p of parts) {
      const buf = await p;
      if (dead) return;
      await add(buf);
    }
    if (ms.readyState === "open") ms.endOfStream();
  })().catch(() => {});
  return () => {
    dead = true;
    ctl.abort();
    if (url) URL.revokeObjectURL(url);
  };
}

type Props = Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "src"> & { src: string };

const StreamVideo = forwardRef<HTMLVideoElement, Props>(function StreamVideo({ src, ...rest }, fwd) {
  const ref = useRef<HTMLVideoElement>(null);
  useImperativeHandle(fwd, () => ref.current as HTMLVideoElement);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    return attach(v, src);
  }, [src]);
  return (
    <video
      ref={ref}
      {...rest}
      controlsList="nodownload noremoteplayback"
      disablePictureInPicture
      draggable={false}
      onContextMenu={(e) => e.preventDefault()}
    />
  );
});

export default StreamVideo;
