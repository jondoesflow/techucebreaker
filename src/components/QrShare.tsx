import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";

export default function QrShare({
  code,
  joinUrl,
}: {
  code: string;
  joinUrl: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-8 shadow-xl">
      <div className="text-sm font-semibold uppercase tracking-widest text-slate-500">
        Join at
      </div>
      <div className="break-all text-center text-lg font-bold text-slate-700">
        {joinUrl.replace(/^https?:\/\//, "")}
      </div>
      <div className="rounded-xl bg-white p-3 shadow-inner">
        <QRCodeSVG value={joinUrl} size={220} includeMargin={false} />
      </div>
      <div className="text-sm font-semibold uppercase tracking-widest text-slate-500">
        Game code
      </div>
      <div className="font-mono text-5xl font-black tracking-[0.3em] text-choice-blue">
        {code}
      </div>
      <button
        type="button"
        onClick={copy}
        className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
      >
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
